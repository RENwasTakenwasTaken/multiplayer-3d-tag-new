import React, { useMemo } from "react";
import * as THREE from 'three';
import { Canvas } from "@react-three/fiber";
import { Sky, Stars, Text, Float } from "@react-three/drei";
import { useGame } from "../hooks/useGame";
import { FirstPersonControls } from "./FirstPersonControls";
import { TEAMS, PLAYER_HEIGHT } from "../game/constants";

export const Game3D: React.FC<{ game: ReturnType<typeof useGame> }> = ({ game }) => {
  const { me, players, projectiles, currentMap, move, shoot, reportTag } = game;

  const walls = useMemo(() => {
    return currentMap.walls.map((wall, i) => (
      <mesh key={i} position={[wall.x, wall.height / 2, wall.z]}>
        <boxGeometry args={[wall.width, wall.height, wall.depth]} />
        <meshStandardMaterial 
          color="#111" 
          emissive="#222"
          roughness={0.1}
          metalness={0.8}
        />
        <lineSegments>
             <edgesGeometry args={[new THREE.BoxGeometry(wall.width, wall.height, wall.depth)]} />
             <lineBasicMaterial color="#0ff" linewidth={2} />
        </lineSegments>
      </mesh>
    ));
  }, [currentMap]);

  return (
    <Canvas 
      shadows 
      camera={{ fov: 75, position: [0, PLAYER_HEIGHT, 0] }}
      className="w-full h-full rounded-xl bg-black"
    >
      <Sky sunPosition={[100, 20, 100]} />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />

      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#050505" roughness={0.5} />
      </mesh>

      {/* Grid Helper with Neon Vibes */}
      <gridHelper args={[100, 50, "#0ff", "#222"]} position={[0, 0.01, 0]} />

      {/* Map Walls */}
      {currentMap.walls.map((wall, i) => (
        <mesh key={i} position={[wall.x, wall.height / 2, wall.z]}>
          <boxGeometry args={[wall.width, wall.height, wall.depth]} />
          <meshStandardMaterial color="#112" emissive="#001" roughness={0.2} />
          {/* Neon Edges */}
          <lineSegments>
            <edgesGeometry args={[new THREE.BoxGeometry(wall.width, wall.height, wall.depth)]} />
            <lineBasicMaterial color="#00ffff" transparent opacity={0.5} />
          </lineSegments>
        </mesh>
      ))}

      {/* Players */}
      {Object.values(players).map((p) => {
        if (p.id === me?.id) return null;
        const teamColor = (TEAMS as any)[p.team]?.color || "#fff";
        const isInvulnerable = Date.now() - p.lastTagged < 2000;
        
        return (
          <group key={p.id} position={[p.x, 0.85, p.z]} rotation={[0, p.ry, 0]}>
            <mesh position={[0, 0, 0]} castShadow>
              <capsuleGeometry args={[0.4, 0.9, 4, 8]} />
              <meshStandardMaterial 
                color={teamColor} 
                emissive={teamColor} 
                emissiveIntensity={isInvulnerable ? 2 : 0.5}
                transparent={isInvulnerable}
                opacity={isInvulnerable ? 0.5 : 1}
              />
            </mesh>
            {/* Player Name */}
            <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
                <Text
                position={[0, 1.5, 0]}
                fontSize={0.3}
                color="white"
                anchorX="center"
                anchorY="middle"
                font="https://fonts.gstatic.com/s/spacegrotesk/v13/V8mQoQDjQSkFtoMM3T6r8E7mF71Q-g.woff"
                >
                {p.name}
                </Text>
            </Float>
          </group>
        );
      })}

      {/* Projectiles */}
      {projectiles.map((p) => {
        const teamColor = (TEAMS as any)[p.team]?.color || "#fff";
        return (
          <mesh key={p.id} position={[p.x, p.y, p.z]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial color={teamColor} emissive={teamColor} emissiveIntensity={2} />
          </mesh>
        );
      })}

      {me && (
        <FirstPersonControls 
          onMove={move} 
          onShoot={shoot} 
          map={currentMap}
          initialPos={{ x: me.x, y: me.y, z: me.z }}
        />
      )}
    </Canvas>
  );
};
