import eventlet
eventlet.monkey_patch()

from flask import Flask, Response, request
from flask_socketio import SocketIO
import cv2
import json
import time
import math
import numpy as np

# --------------------------
# --- MAPPING CONFIG & STATE ---
# --------------------------
MAP_SIZE_METERS = 10 # Map will represent a 10x10 meter area
CELL_RESOLUTION_CM = 10 # Each cell is 10cm x 10cm
MAP_SIZE_CELLS = int((MAP_SIZE_METERS * 100) / CELL_RESOLUTION_CM) # 100 cells x 100 cells

map_grid = [[0 for _ in range(MAP_SIZE_CELLS)] for _ in range(MAP_SIZE_CELLS)] # 0: Unknown, 1: Free, 2: Occupied

robot_state = {
    "x_cm": (MAP_SIZE_METERS * 100) / 2, # Start in the center of the map
    "y_cm": (MAP_SIZE_METERS * 100) / 2,
    "heading_deg": 0.0 # 0 degrees is facing positive X
}
robot_path = [] # To store the history of the robot's path for visualization

latest_camera_frame = None
last_map_update_time = time.time()

# --------------------------
# Flask + SocketIO Setup
# --------------------------
app = Flask(__name__)
socketio = SocketIO(app, cors_allowed_origins="*", logger=True, engineio_logger=True)

# --------------------------
# Camera & Computer Vision
# --------------------------
def stream_and_capture_camera():
    """Background task to stream frames and make them available for mapping."""
    global latest_camera_frame
    camera = None
    try:
        camera = cv2.VideoCapture(0)
        if not camera.isOpened(): raise ConnectionError("Could not open video device")
        print("Camera initialized successfully.")
    except Exception as e:
        print(f"CRITICAL: Error initializing camera: {e}")
        return

    while True:
        success, frame = camera.read()
        if success:
            latest_camera_frame = frame.copy() # Save the raw frame for processing
            # Resize for efficient streaming (optional)
            display_frame = cv2.resize(frame, (640, 480))
            _, buffer = cv2.imencode('.jpg', display_frame)
            socketio.emit('camera_frame', buffer.tobytes()) # Stream to UI
        socketio.sleep(0.05)  # ~20 FPS

def detect_obstacles(frame):
    """
    Analyzes a frame to find obstacles. Returns a list of detected objects.
    This simple version detects bright red objects.
    """
    if frame is None:
        return []

    detected = []
    hsv_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)

    # Define range for red color in HSV
    lower_red1 = np.array([0, 120, 70])
    upper_red1 = np.array([10, 255, 255])
    mask1 = cv2.inRange(hsv_frame, lower_red1, upper_red1)

    lower_red2 = np.array([170, 120, 70])
    upper_red2 = np.array([180, 255, 255])
    mask2 = cv2.inRange(hsv_frame, lower_red2, upper_red2)

    mask = mask1 + mask2 # Combine masks for red color wrap-around

    # Optional: Morphological operations to clean up the mask
    kernel = np.ones((5,5),np.uint8)
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel)

    contours, _ = cv2.findContours(mask, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)

    for cnt in contours:
        area = cv2.contourArea(cnt)
        if area > 1000: # Filter out small noise, adjust as needed
            x, y, w, h = cv2.boundingRect(cnt)

            # --- Distance & Angle Estimation ---
            # This is a very rough estimate. You'll need to calibrate these values.
            # Assume a fixed camera height and known object height for perspective calculation.
            # For demonstration, we'll use a simplified inverse perspective mapping concept.

            # Assuming objects closer to the bottom of the frame are closer in real world
            # Max distance (e.g., 200cm at top of view) to min distance (e.g., 20cm at bottom)
            # This is highly dependent on camera calibration and setup!
            # A more robust solution involves camera intrinsics and a known object size.

            # Simple linear mapping for demo purposes
            frame_height = frame.shape[0]
            distance_cm = 20 + (1 - (y + h) / frame_height) * 180 # 20cm to 200cm

            # Angle relative to the center of the camera's view
            center_x_pixel = x + w / 2
            frame_center_x_pixel = frame.shape[1] / 2
            CAMERA_FOV_DEG = 60 # Typical webcam FOV (horizontal)

            # Calculate angle from robot's forward axis
            angle_deg = ((center_x_pixel - frame_center_x_pixel) / frame_center_x_pixel) * (CAMERA_FOV_DEG / 2)

            detected.append({"distance_cm": distance_cm, "angle_deg": angle_deg})

    return detected

# --------------------------
# --- ROBOT MOTION SIMULATION (No MPU6050) ---
# --------------------------
# These functions simulate robot movement based on commands.
# In a real setup, these would trigger motor commands and the robot_state would be
# updated by odometry/IMU. For camera-only, we assume perfect movement.

def move_robot_forward(distance_cm):
    global robot_state
    heading_rad = math.radians(robot_state['heading_deg'])
    robot_state['x_cm'] += distance_cm * math.cos(heading_rad)
    robot_state['y_cm'] += distance_cm * math.sin(heading_rad)
    robot_path.append((robot_state['x_cm'], robot_state['y_cm']))
    print(f"Robot moved forward {distance_cm} cm to ({robot_state['x_cm']:.1f}, {robot_state['y_cm']:.1f})")

def turn_robot(angle_deg):
    global robot_state
    robot_state['heading_deg'] += angle_deg
    robot_state['heading_deg'] %= 360
    if robot_state['heading_deg'] < 0: robot_state['heading_deg'] += 360
    robot_path.append((robot_state['x_cm'], robot_state['y_cm'])) # Add point to path to show turn
    print(f"Robot turned {angle_deg} deg to {robot_state['heading_deg']:.1f} deg")

# --------------------------
# --- MAPPING ENGINE ---
# --------------------------
def mapping_engine():
    """
    The core "brain" for camera-only mapping.
    This task continuously:
    1. Processes the latest camera frame for obstacles.
    2. Updates the 2D occupancy grid based on detected obstacles and robot's assumed position.
    3. Emits the map data to the frontend.
    """
    global robot_state, map_grid, last_map_update_time, robot_path

    while True:
        # Clear map area around the robot to mark as "free" space
        # This prevents old obstacle detections from staying on the map where robot has moved.
        clear_radius_cm = 30 # How far around the robot to mark as free
        for y_offset in range(-clear_radius_cm, clear_radius_cm + 1, CELL_RESOLUTION_CM):
            for x_offset in range(-clear_radius_cm, clear_radius_cm + 1, CELL_RESOLUTION_CM):
                current_x_cm = robot_state['x_cm'] + x_offset
                current_y_cm = robot_state['y_cm'] + y_offset

                map_x_idx = int(current_x_cm / CELL_RESOLUTION_CM)
                map_y_idx = int(current_y_cm / CELL_RESOLUTION_CM)

                if 0 <= map_x_idx < MAP_SIZE_CELLS and 0 <= map_y_idx < MAP_SIZE_CELLS:
                    # Mark as free space if within bounds (1)
                    if map_grid[map_y_idx][map_x_idx] != 2: # Don't overwrite confirmed obstacles
                        map_grid[map_y_idx][map_x_idx] = 1

        # --- 1. Obstacle Detection (Perception) ---
        if latest_camera_frame is not None:
            obstacles = detect_obstacles(latest_camera_frame)
            for obs in obstacles:
                # Calculate the global coordinates of the detected obstacle
                # The angle is relative to the robot's current heading
                obstacle_heading_rad = math.radians(robot_state['heading_deg'] + obs['angle_deg'])

                obstacle_x_cm = robot_state['x_cm'] + obs['distance_cm'] * math.cos(obstacle_heading_rad)
                obstacle_y_cm = robot_state['y_cm'] + obs['distance_cm'] * math.sin(obstacle_heading_rad)

                # Convert cm coordinates to map grid indices
                map_x_idx = int(obstacle_x_cm / CELL_RESOLUTION_CM)
                map_y_idx = int(obstacle_y_cm / CELL_RESOLUTION_CM)

                # Update the map cell to 'Occupied' (2)
                if 0 <= map_x_idx < MAP_SIZE_CELLS and 0 <= map_y_idx < MAP_SIZE_CELLS:
                    map_grid[map_y_idx][map_x_idx] = 2 # Mark as Occupied
                    # print(f"Obstacle detected at ({obstacle_x_cm:.1f}, {obstacle_y_cm:.1f}) -> Grid ({map_x_idx}, {map_y_idx})")


        # --- 2. Emit Map Update to Frontend ---
        map_payload = {
            "robot_position": robot_state,
            "robot_path": robot_path, # Send path history
            "map_grid": map_grid,
            "map_config": {
                "size_cells": MAP_SIZE_CELLS,
                "resolution_cm": CELL_RESOLUTION_CM
            }
        }
        socketio.emit('map_update', map_payload)

        socketio.sleep(0.5) # Update map twice per second

# --------------------------
# Command Endpoint (MODIFIED to simulate movement)
# --------------------------
@app.route('/send_command', methods=['POST'])
def send_command():
    # In camera-only mode, we simulate movement based on commands
    # You would typically have a serial connection to send these commands
    # to your actual robot.
    try:
        cmd = request.json
        print(f"Received command: {cmd}")

        # Simulate robot movement based on command
        if cmd.get("action") == "move_forward":
            move_robot_forward(cmd.get("distance_cm", 20)) # Move 20cm by default
            return {"status": "ok", "action": "moved_forward", "new_pose": robot_state}, 200
        elif cmd.get("action") == "turn":
            turn_robot(cmd.get("angle_deg", 30)) # Turn 30 degrees by default
            return {"status": "ok", "action": "turned", "new_pose": robot_state}, 200
        elif cmd.get("action") == "stop":
            print("Robot stopped (simulated)")
            return {"status": "ok", "action": "stopped"}, 200

        return {"status": "error", "msg": "Unknown command"}, 400
    except Exception as e:
        return {"status": "error", "msg": str(e)}, 500

# --------------------------
# Main Execution
# --------------------------
if __name__ == "__main__":
    print("Starting robot server with Camera-Only Mapping Engine...")
    # NOTE: read_serial is commented out as we're not using MPU6050 for mapping now.
    # If you still want to read serial for other sensors (like DHT11), uncomment it.
    # socketio.start_background_task(target=read_serial)
    socketio.start_background_task(target=stream_and_capture_camera)
    socketio.start_background_task(target=mapping_engine)
    socketio.run(app, host="0.0.0.0", port=5000)
