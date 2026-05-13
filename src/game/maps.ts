export interface Wall {
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
}

export interface GameMap {
  id: string;
  name: string;
  walls: Wall[];
  spawnPoints: { x: number, z: number, team?: string }[];
}

export const MAPS: Record<string, GameMap> = {
  neon_maze: {
    id: "neon_maze",
    name: "Neon Maze",
    walls: [
      // Outer boundaries (Floor is implicit at y=0)
      { x: 0, z: -25, width: 50, depth: 1, height: 4 }, // North
      { x: 0, z: 25, width: 50, depth: 1, height: 4 }, // South
      { x: -25, z: 0, width: 1, depth: 50, height: 4 }, // West
      { x: 25, z: 0, width: 1, depth: 50, height: 4 },  // East
      
      // Internal walls
      { x: -10, z: -10, width: 10, depth: 1, height: 3 },
      { x: 10, z: 10, width: 1, depth: 10, height: 3 },
      { x: 0, z: 0, width: 5, depth: 5, height: 2 },
      { x: -15, z: 15, width: 1, depth: 8, height: 3 },
      { x: 15, z: -15, width: 8, depth: 1, height: 3 },
    ],
    spawnPoints: [
      { x: -20, z: -20, team: "CYAN" },
      { x: -20, z: 20, team: "CYAN" },
      { x: 20, z: -20, team: "MAGENTA" },
      { x: 20, z: 20, team: "MAGENTA" },
    ]
  }
};
