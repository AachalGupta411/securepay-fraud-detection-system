"""WebSocket endpoint."""

from __future__ import annotations

import asyncio
import json
import logging

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.websocket.manager import manager

logger = logging.getLogger(__name__)
router = APIRouter()


@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket) -> None:
    await manager.connect(websocket)
    try:
        # Send a hello message so the client immediately knows it's connected.
        await websocket.send_text(json.dumps({"event": "hello", "data": {"message": "connected"}}))

        while True:
            # We keep the connection alive; if the client sends anything we echo a pong.
            try:
                raw = await asyncio.wait_for(websocket.receive_text(), timeout=30)
            except asyncio.TimeoutError:
                try:
                    await websocket.send_text(json.dumps({"event": "ping", "data": {}}))
                    continue
                except Exception:
                    break
            try:
                payload = json.loads(raw)
            except json.JSONDecodeError:
                payload = {"raw": raw}
            await websocket.send_text(json.dumps({"event": "pong", "data": payload}))
    except WebSocketDisconnect:
        pass
    finally:
        await manager.disconnect(websocket)
