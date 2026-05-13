import { io, Socket } from "socket.io-client";
import { useEffect, useRef, useState } from "react";
import { PROJECTILE_SPEED } from "../game/constants";
import { MAPS } from "../game/maps";
import confetti from "canvas-confetti";

export interface Player {
  id: string;
  name: string;
  team: string;
  x: number;
  y: number;
  z: number;
  ry: number; // Rotation Y (horizontal look)
  rx: number; // Rotation X (vertical look)
  score: number;
  lastTagged: number;
}

export interface Projectile {
  id: string;
  ownerId: string;
  team: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
}

export function useGame() {
  const socketRef = useRef<Socket | null>(null);
  const [players, setPlayers] = useState<Record<string, Player>>({});
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [me, setMe] = useState<Player | null>(null);
  const [currentMap] = useState(MAPS.neon_maze);

  useEffect(() => {
    const socket = io();
    socketRef.current = socket;

    socket.on("init-state", (data) => {
      setPlayers(data.players);
      if (data.players[socket.id]) {
        setMe(data.players[socket.id]);
      }
    });

    socket.on("player-joined", (player) => {
      setPlayers(prev => ({ ...prev, [player.id]: player }));
    });

    socket.on("player-moved", (data) => {
      setPlayers(prev => ({
        ...prev,
        [data.id]: { ...prev[data.id], ...data }
      }));
    });

    socket.on("player-left", (id) => {
      setPlayers(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    });

    socket.on("projectile-fired", (p) => {
      setProjectiles(prev => [...prev, p]);
    });

    socket.on("player-tagged", ({ taggedId, taggerId, newScore }) => {
      setPlayers(prev => ({
        ...prev,
        [taggerId]: { ...prev[taggerId], score: newScore },
        [taggedId]: { ...prev[taggedId], lastTagged: Date.now() }
      }));
      
      if (socket.id === taggerId) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const join = (name: string, team: string) => {
    socketRef.current?.emit("join-game", { name, team });
  };

  const move = (x: number, y: number, z: number, rx: number, ry: number) => {
    socketRef.current?.emit("move", { x, y, z, rx, ry });
    setMe(prev => prev ? { ...prev, x, y, z, rx, ry } : null);
  };

  const shoot = (direction: { x: number, y: number, z: number }) => {
    if (!me) return;
    const vx = direction.x * PROJECTILE_SPEED;
    const vy = direction.y * PROJECTILE_SPEED;
    const vz = direction.z * PROJECTILE_SPEED;
    
    socketRef.current?.emit("shoot", {
      x: me.x + direction.x * 0.5,
      y: me.y + direction.y * 0.5,
      z: me.z + direction.z * 0.5,
      vx,
      vy,
      vz
    });
  };

  const reportTag = (taggerId: string) => {
    socketRef.current?.emit("tagged", { taggerId });
  };

  return { players, projectiles, me, currentMap, join, move, shoot, reportTag, setProjectiles };
}
