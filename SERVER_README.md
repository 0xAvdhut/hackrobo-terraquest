# Camera Mapping Server

This server provides camera-only mapping functionality for the robot control system.

## Features

- Real-time camera streaming via WebSocket
- Obstacle detection using computer vision
- 2D occupancy grid mapping
- Robot movement simulation
- REST API for robot commands

## Installation

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

## Running the Server

```bash
python camera_mapping_server.py
```

The server will start on `http://localhost:5000`

## API Endpoints

### POST /send_command
Send robot movement commands.

**Request body:**
```json
{
  "action": "move_forward",
  "distance_cm": 20
}
```

**Available actions:**
- `move_forward` - Move robot forward/backward
- `turn` - Turn robot left/right
- `stop` - Stop robot

**Parameters:**
- `distance_cm` - Distance to move in centimeters (positive = forward, negative = backward)
- `angle_deg` - Angle to turn in degrees (positive = right, negative = left)

## WebSocket Events

### Outgoing (Server → Client)

- `camera_frame` - Camera frame data as JPEG bytes
- `map_update` - Updated occupancy map data

### Incoming (Client → Server)

- Standard Socket.IO connection events

## Configuration

The mapping system uses the following default configuration:

- Map size: 10x10 meters
- Cell resolution: 10cm x 10cm
- Grid size: 100x100 cells
- Camera FOV: 60 degrees (horizontal)

## Obstacle Detection

The system detects red-colored obstacles using HSV color filtering. To improve detection:

1. Place red markers/objects in the environment
2. Ensure good lighting conditions
3. Adjust HSV thresholds in the `detect_obstacles()` function if needed

## Notes

- This is a simulation mode - robot movement is simulated, not actual hardware control
- Camera initialization may fail if no camera is available
- Map updates are sent twice per second
- Camera frames are streamed at ~20 FPS
