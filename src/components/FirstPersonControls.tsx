import React, { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3, Euler } from 'three';
import { PLAYER_SPEED } from '../game/constants';
import { GameMap } from '../game/maps';

interface Props {
  onMove: (x: number, y: number, z: number, rx: number, ry: number) => void;
  onShoot: (direction: { x: number, y: number, z: number }) => void;
  map: GameMap;
  initialPos: { x: number, y: number, z: number };
}

export const FirstPersonControls: React.FC<Props> = ({ onMove, onShoot, map, initialPos }) => {
  const { camera, gl } = useThree();
  const moveState = useRef({ forward: false, backward: false, left: false, right: false });
  const velocity = useRef(new Vector3());
  const rotation = useRef(new Euler(0, 0, 0, 'YXZ'));
  
  const lastUpdate = useRef(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyW') moveState.current.forward = true;
      if (e.code === 'KeyS') moveState.current.backward = true;
      if (e.code === 'KeyA') moveState.current.left = true;
      if (e.code === 'KeyD') moveState.current.right = true;
      if (e.code === 'Space') {
        const dir = new Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
        onShoot({ x: dir.x, y: dir.y, z: dir.z });
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyW') moveState.current.forward = false;
      if (e.code === 'KeyS') moveState.current.backward = false;
      if (e.code === 'KeyA') moveState.current.left = false;
      if (e.code === 'KeyD') moveState.current.right = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement === gl.domElement) {
        rotation.current.y -= e.movementX * 0.002;
        rotation.current.x -= e.movementY * 0.002;
        rotation.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, rotation.current.x));
      }
    };

    const handleClick = () => {
      gl.domElement.requestPointerLock();
      const dir = new Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      onShoot({ x: dir.x, y: dir.y, z: dir.z });
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    gl.domElement.addEventListener('click', handleClick);

    camera.position.set(initialPos.x, initialPos.y, initialPos.z);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      gl.domElement.removeEventListener('click', handleClick);
    };
  }, [camera, gl, onShoot, initialPos]);

  useFrame((state, delta) => {
    const direction = new Vector3();
    const frontVector = new Vector3(0, 0, Number(moveState.current.backward) - Number(moveState.current.forward));
    const sideVector = new Vector3(Number(moveState.current.left) - Number(moveState.current.right), 0, 0);

    direction.subVectors(frontVector, sideVector).normalize().multiplyScalar(PLAYER_SPEED).applyEuler(new Euler(0, rotation.current.y, 0));
    
    const nextPos = camera.position.clone().add(direction);

    // Collision detection
    let collided = false;
    for (const wall of map.walls) {
      if (
        nextPos.x > wall.x - wall.width / 2 - 0.5 && nextPos.x < wall.x + wall.width / 2 + 0.5 &&
        nextPos.z > wall.z - wall.depth / 2 - 0.5 && nextPos.z < wall.z + wall.depth / 2 + 0.5
      ) {
        collided = true;
        break;
      }
    }

    if (!collided) {
      camera.position.copy(nextPos);
    }
    
    camera.rotation.copy(rotation.current);

    const now = state.clock.getElapsedTime();
    if (now - lastUpdate.current > 0.05) { // 20fps sync
      onMove(camera.position.x, camera.position.y, camera.position.z, camera.rotation.x, camera.rotation.y);
      lastUpdate.current = now;
    }
  });

  return null;
};
