import React from 'react';
import * as THREE from 'three';
import type { LandmarkSharedProps } from './pentateuchHistoryLandmarks';

/**
 * 22 bespoke Bible-accurate centerpiece landmarks for
 * Wisdom & Poetry (Job–Song), Major Prophets (Isa–Dan), and Minor Prophets (Hos–Mal).
 */
export function renderPoetryProphetsLandmark(
  osis: string,
  { accentColor, flagstoneTex, barkTex, leafTex, walnutTex }: LandmarkSharedProps,
): React.ReactNode | null {
  switch (osis) {
    case 'Job':
      return (
        // Windswept Desert Altar + Radiant Starry Whirlwind Spiral
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 0.55, 1.2]} castShadow>
            <cylinderGeometry args={[2.0, 2.6, 1.1, 10]} />
            <meshStandardMaterial color="#8f7254" roughness={0.92} />
          </mesh>
          {[2.6, 3.8, 5.0, 6.2, 7.4].map((y, i) => (
            <mesh key={y} position={[0, y, -1.8]} rotation={[Math.PI * 0.48, 0, i * 0.4]}>
              <torusGeometry args={[1.4 + i * 0.55, 0.11, 8, 28]} />
              <meshStandardMaterial color="#e8d6a8" emissive="#c9a85c" emissiveIntensity={0.65} transparent opacity={0.65} />
            </mesh>
          ))}
        </group>
      );

    case 'Ps':
      return (
        // Misty Sapphire Peaks + Still Reflecting Pool + Golden Davidic Harp Arch
        <group position={[0, 0, -13]}>
          <mesh position={[-5.2, 3.2, -2.5]} castShadow>
            <coneGeometry args={[5.5, 6.4, 8]} />
            <meshStandardMaterial color="#4e6b7d" roughness={0.92} />
          </mesh>
          <mesh position={[5.2, 3.8, -2.5]} castShadow>
            <coneGeometry args={[5.8, 7.6, 8]} />
            <meshStandardMaterial color="#456173" roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.06, 2.4]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[3.4, 28]} />
            <meshStandardMaterial color="#4f97b0" roughness={0.12} metalness={0.35} />
          </mesh>
          <mesh position={[0, 3.0, -1.2]}>
            <torusGeometry args={[2.4, 0.14, 10, 30, Math.PI]} />
            <meshStandardMaterial color="#d4af5c" metalness={0.82} roughness={0.22} />
          </mesh>
          {[-1.2, -0.6, 0, 0.6, 1.2].map((x) => (
            <mesh key={x} position={[x, 3.0, -1.2]}>
              <cylinderGeometry args={[0.025, 0.025, 2.3, 6]} />
              <meshStandardMaterial color="#f5dc93" metalness={0.85} roughness={0.2} />
            </mesh>
          ))}
        </group>
      );

    case 'Prov':
      return (
        // Seven Pillars of Wisdom Classical Marble Cloister (Prov 9:1)
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 0.25, -1.0]} receiveShadow>
            <cylinderGeometry args={[6.2, 6.6, 0.5, 7]} />
            <meshStandardMaterial map={flagstoneTex} color="#e6dcc8" roughness={0.56} />
          </mesh>
          {Array.from({ length: 7 }, (_, i) => {
            const a = (i / 7) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 4.5, 2.8, -1.0 + Math.sin(a) * 4.5]} castShadow>
                <cylinderGeometry args={[0.26, 0.32, 4.6, 14]} />
                <meshStandardMaterial color="#ebe2cf" roughness={0.48} />
              </mesh>
            );
          })}
          <mesh position={[0, 5.2, -1.0]} castShadow>
            <torusGeometry args={[4.5, 0.24, 10, 28]} />
            <meshStandardMaterial color={accentColor} metalness={0.72} roughness={0.26} />
          </mesh>
        </group>
      );

    case 'Eccl':
      return (
        // Contemplative Sundial Pavilion ("A Time to Every Purpose")
        <group position={[0, 0, -12]}>
          <mesh position={[0, 0.25, 0]} receiveShadow>
            <cylinderGeometry args={[4.8, 5.2, 0.5, 24]} />
            <meshStandardMaterial map={flagstoneTex} color="#d9cbb3" roughness={0.68} />
          </mesh>
          <mesh position={[0, 1.4, 0]} castShadow>
            <cylinderGeometry args={[0.45, 0.72, 1.9, 12]} />
            <meshStandardMaterial color="#c9baa0" roughness={0.65} />
          </mesh>
          {/* Tilted Bronze Sundial Gnomon */}
          <mesh position={[0, 2.55, 0]} rotation={[0.45, 0, 0]}>
            <cylinderGeometry args={[1.25, 1.25, 0.12, 24]} />
            <meshStandardMaterial color="#b88e42" metalness={0.76} roughness={0.26} />
          </mesh>
          <mesh position={[0, 3.15, -0.35]} rotation={[-0.45, 0, 0]}>
            <coneGeometry args={[0.12, 1.2, 4]} />
            <meshStandardMaterial color="#d9b45a" metalness={0.8} roughness={0.24} />
          </mesh>
        </group>
      );

    case 'Song':
      return (
        // Blossom Rose Arbor & Quiet Courtyard Fountain
        <group position={[0, 0, -12]}>
          <mesh position={[0, 0.4, 1.0]}>
            <cylinderGeometry args={[2.2, 2.5, 0.8, 18]} />
            <meshStandardMaterial color="#e0d6c2" roughness={0.54} />
          </mesh>
          <mesh position={[0, 0.82, 1.0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.95, 22]} />
            <meshStandardMaterial color="#62b2b8" roughness={0.12} metalness={0.3} />
          </mesh>
          {[-2.8, 2.8].map((x) => (
            <mesh key={x} position={[x, 2.4, -2.0]} castShadow>
              <cylinderGeometry args={[0.2, 0.24, 4.8, 10]} />
              <meshStandardMaterial color="#e2d7c5" roughness={0.55} />
            </mesh>
          ))}
          <mesh position={[0, 4.4, -2.0]}>
            <torusGeometry args={[2.8, 0.36, 10, 26, Math.PI]} />
            <meshStandardMaterial color="#ecc6ce" roughness={0.78} />
          </mesh>
        </group>
      );

    case 'Isa':
      return (
        // Luminous Seraphim Throne Arch with Glowing Altar Coal
        <group position={[0, 0, -13]}>
          <mesh position={[0, 3.6, -1.5]} castShadow>
            <boxGeometry args={[10.2, 7.2, 1.6]} />
            <meshStandardMaterial color="#e8dec8" roughness={0.52} />
          </mesh>
          {[-4.2, 4.2].map((wx) => (
            <mesh key={wx} position={[wx, 4.2, 0]} rotation={[0, wx < 0 ? 0.35 : -0.35, wx < 0 ? 0.25 : -0.25]}>
              <boxGeometry args={[2.6, 5.2, 0.22]} />
              <meshStandardMaterial color="#f5e6c0" emissive="#d4af5c" emissiveIntensity={0.45} />
            </mesh>
          ))}
          <mesh position={[0, 1.1, 2.2]} castShadow>
            <boxGeometry args={[1.8, 1.4, 1.4]} />
            <meshStandardMaterial color="#c9a252" metalness={0.76} roughness={0.26} />
          </mesh>
          <mesh position={[0, 1.95, 2.2]}>
            <dodecahedronGeometry args={[0.28, 0]} />
            <meshStandardMaterial color="#ffcf88" emissive="#ff6b1a" emissiveIntensity={2.0} />
          </mesh>
        </group>
      );

    case 'Jer':
      return (
        // Watchman's Cracked Clay Vessel & Potter's Wheel Terrace
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 2.6, -2.5]} castShadow>
            <boxGeometry args={[11.4, 5.2, 1.8]} />
            <meshStandardMaterial color="#c2a988" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.65, 2.2]} castShadow>
            <cylinderGeometry args={[1.35, 1.5, 0.35, 22]} />
            <meshStandardMaterial color="#8f6240" roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.6, 2.2]} castShadow>
            <cylinderGeometry args={[0.42, 0.68, 1.6, 14]} />
            <meshStandardMaterial color="#b36d46" roughness={0.74} />
          </mesh>
        </group>
      );

    case 'Lam':
      return (
        // Quiet Twilight Weeping Arch & 3 Morning Mercy Lanterns
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 3.0, -1.5]}>
            <torusGeometry args={[3.8, 0.42, 10, 28, Math.PI]} />
            <meshStandardMaterial color="#4e526b" roughness={0.78} />
          </mesh>
          {[-2.2, 0, 2.2].map((lx) => (
            <group key={lx} position={[lx, 0, 1.8]}>
              <mesh position={[0, 1.1, 0]}>
                <cylinderGeometry args={[0.08, 0.12, 2.2, 8]} />
                <meshStandardMaterial color="#8f7142" metalness={0.72} roughness={0.32} />
              </mesh>
              <mesh position={[0, 2.35, 0]}>
                <sphereGeometry args={[0.24, 10, 10]} />
                <meshStandardMaterial color="#fff0c6" emissive="#f2b24e" emissiveIntensity={1.9} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'Ezek':
      return (
        // Spinning Visionary Wheels Within Wheels Over Living River
        <group position={[0, 4.4, -12]}>
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[3.6, 0.2, 12, 36]} />
            <meshStandardMaterial color="#f5dc93" emissive="#c9a252" emissiveIntensity={1.2} metalness={0.82} roughness={0.2} />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[3.6, 0.2, 12, 36]} />
            <meshStandardMaterial color="#75c7d9" emissive="#3c8ea8" emissiveIntensity={1.1} metalness={0.7} roughness={0.22} />
          </mesh>
          <mesh>
            <octahedronGeometry args={[1.05, 0]} />
            <meshStandardMaterial color="#fff8e1" emissive="#f5c962" emissiveIntensity={1.9} />
          </mesh>
        </group>
      );

    case 'Dan':
      return (
        // Babylon's Lapis Ishtar Gate + Golden Statue + Fiery Furnace Arch
        <group position={[0, 0, -13.5]}>
          <mesh position={[0, 4.4, 0]} castShadow>
            <boxGeometry args={[12.8, 8.8, 2.2]} />
            <meshStandardMaterial color="#234d8c" roughness={0.44} metalness={0.25} />
          </mesh>
          <mesh position={[0, 8.95, 0]}>
            <boxGeometry args={[13.6, 0.55, 2.6]} />
            <meshStandardMaterial color="#d4af5c" metalness={0.76} roughness={0.24} />
          </mesh>
          {/* Furnace Glow Opening */}
          <mesh position={[0, 2.0, 1.18]}>
            <boxGeometry args={[3.2, 3.8, 0.2]} />
            <meshStandardMaterial color="#ffb04a" emissive="#ff6b1a" emissiveIntensity={1.65} />
          </mesh>
          <pointLight position={[0, 2.2, 2.8]} intensity={3.4} distance={18} color="#ff9d42" />
        </group>
      );

    case 'Hos':
      return (
        // Terraced Olive Vineyard & Dew-Lit Morning Arbor
        <group position={[0, 0, -12]}>
          {[-4.5, -1.5, 1.5, 4.5].map((x) => (
            <group key={x} position={[x, 0, -1]}>
              <mesh position={[0, 1.2, 0]} castShadow>
                <cylinderGeometry args={[0.16, 0.22, 2.4, 8]} />
                <meshStandardMaterial map={barkTex} color="#5c3e28" roughness={0.9} />
              </mesh>
              <mesh position={[0, 2.6, 0]} scale={[1.25, 0.72, 1.1]}>
                <icosahedronGeometry args={[0.85, 1]} />
                <meshStandardMaterial map={leafTex} color="#558240" roughness={0.8} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'Joel':
      return (
        // Dawn Ridge With Radiant Golden Outpouring Cloud
        <group position={[0, 0, -13]}>
          <mesh position={[0, 2.2, -1.5]} castShadow>
            <coneGeometry args={[7.2, 4.4, 10]} />
            <meshStandardMaterial color="#8f6c4a" roughness={0.9} />
          </mesh>
          <mesh position={[0, 6.4, -1.5]}>
            <cylinderGeometry args={[2.8, 1.2, 4.5, 16, 1, true]} />
            <meshBasicMaterial color="#ffe2a3" transparent opacity={0.28} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
      );

    case 'Amos':
      return (
        // Plumb Line Monument Over Rushing Waters of Justice
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 3.6, -1.5]} castShadow>
            <boxGeometry args={[10.5, 0.55, 1.2]} />
            <meshStandardMaterial color="#c9baa0" roughness={0.68} />
          </mesh>
          {[-4.5, 4.5].map((x) => (
            <mesh key={x} position={[x, 1.8, -1.5]} castShadow>
              <boxGeometry args={[1.1, 3.6, 1.1]} />
              <meshStandardMaterial color="#b5a387" roughness={0.72} />
            </mesh>
          ))}
          {/* Hanging Golden Plumb Line */}
          <mesh position={[0, 2.3, -1.5]}>
            <cylinderGeometry args={[0.03, 0.03, 2.4, 6]} />
            <meshStandardMaterial color="#d4af5c" metalness={0.82} roughness={0.2} />
          </mesh>
          <mesh position={[0, 1.0, -1.5]}>
            <coneGeometry args={[0.35, 0.72, 10]} />
            <meshStandardMaterial color="#e0be66" metalness={0.85} roughness={0.18} />
          </mesh>
        </group>
      );

    case 'Obad':
      return (
        // Red Edom Sandstone Cliffs & Eagle's Aerie Crest
        <group position={[0, 0, -13.5]}>
          {[-5.4, 0, 5.4].map((x, i) => (
            <mesh key={x} position={[x, 4.0 + (i === 1 ? 2.2 : 0), i === 1 ? -1.5 : 0]} castShadow>
              <cylinderGeometry args={[1.8, 3.2, 8.0 + (i === 1 ? 4.4 : 0), 7]} />
              <meshStandardMaterial color="#a65238" roughness={0.94} />
            </mesh>
          ))}
        </group>
      );

    case 'Jonah':
      return (
        // Great Coastal Ship of Tarshish + Sea Cliffs + Vine Shelter
        <group position={[0, 0, -12]}>
          <group position={[0, 0.55, -1.5]} rotation={[0, 0.2, 0.04]}>
            <mesh castShadow>
              <boxGeometry args={[2.8, 1.2, 6.2]} />
              <meshStandardMaterial map={walnutTex} color="#593822" roughness={0.82} />
            </mesh>
            <mesh position={[0, 2.6, 0]}>
              <cylinderGeometry args={[0.1, 0.14, 4.4, 8]} />
              <meshStandardMaterial color="#422a19" roughness={0.86} />
            </mesh>
            <mesh position={[0, 3.0, 0.45]} rotation={[0, 0.1, 0]}>
              <planeGeometry args={[3.4, 2.6]} />
              <meshStandardMaterial color="#f2e6cf" side={THREE.DoubleSide} roughness={0.82} />
            </mesh>
          </group>
          {/* Coastal Sea Arch */}
          <mesh position={[-7.5, 2.6, -2.5]}>
            <torusGeometry args={[3.4, 0.72, 9, 20, Math.PI]} />
            <meshStandardMaterial color="#75786e" roughness={0.92} />
          </mesh>
        </group>
      );

    case 'Mic':
      return (
        // Humble Bethlehem Arch Overlooking Ploughshare Terraces
        <group position={[0, 0, -12]}>
          <mesh position={[0, 2.4, -2.0]} castShadow>
            <boxGeometry args={[7.4, 4.8, 3.2]} />
            <meshStandardMaterial color="#e0d5be" roughness={0.68} />
          </mesh>
          <mesh position={[0, 5.2, -2.0]}>
            <sphereGeometry args={[2.0, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#e8decb" roughness={0.64} />
          </mesh>
          <mesh position={[0, 7.6, -2.0]}>
            <octahedronGeometry args={[0.55, 0]} />
            <meshStandardMaterial color="#fff4cf" emissive="#f5c962" emissiveIntensity={1.9} />
          </mesh>
        </group>
      );

    case 'Nah':
      return (
        // Storm-Proof Stone Stronghold Citadel
        <group position={[0, 0, -13]}>
          <mesh position={[0, 3.4, -1.5]} castShadow>
            <boxGeometry args={[8.8, 6.8, 4.8]} />
            <meshStandardMaterial color="#78726a" roughness={0.86} />
          </mesh>
          {[-4.2, 4.2].map((x) => (
            <mesh key={x} position={[x, 4.4, 0.4]} castShadow>
              <cylinderGeometry args={[1.4, 1.7, 8.8, 8]} />
              <meshStandardMaterial color="#666059" roughness={0.88} />
            </mesh>
          ))}
        </group>
      );

    case 'Hab':
      return (
        // Elevated Prophet's Watchtower Above Misty Peaks
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 4.2, -1.5]} castShadow>
            <boxGeometry args={[3.4, 8.4, 3.4]} />
            <meshStandardMaterial color="#cfc0a4" roughness={0.76} />
          </mesh>
          <mesh position={[0, 8.7, -1.5]} castShadow>
            <boxGeometry args={[4.4, 0.65, 4.4]} />
            <meshStandardMaterial color="#b38a42" metalness={0.65} roughness={0.3} />
          </mesh>
          <pointLight position={[0, 9.8, -1.5]} intensity={2.4} distance={18} color="#ffe4a3" />
        </group>
      );

    case 'Zeph':
      return (
        // Radiant Dawn Sanctuary Pavilions of the Remnant
        <group position={[0, 0, -12]}>
          <mesh position={[0, 0.4, -1.0]}>
            <cylinderGeometry args={[5.5, 6.0, 0.8, 12]} />
            <meshStandardMaterial map={flagstoneTex} color="#e8decb" roughness={0.58} />
          </mesh>
          <mesh position={[0, 4.2, -1.0]}>
            <torusGeometry args={[3.6, 0.2, 10, 32]} />
            <meshStandardMaterial color="#f2cf78" emissive="#d4af5c" emissiveIntensity={1.1} />
          </mesh>
        </group>
      );

    case 'Hag':
      return (
        // Fresh Cedar Beam Portal Frame of the Rebuilt House
        <group position={[0, 0, -12]}>
          {[-3.8, 3.8].map((x) => (
            <mesh key={x} position={[x, 2.8, -1.0]} castShadow>
              <boxGeometry args={[0.9, 5.6, 0.9]} />
              <meshStandardMaterial map={walnutTex} color="#6b4426" roughness={0.8} />
            </mesh>
          ))}
          <mesh position={[0, 5.6, -1.0]} castShadow>
            <boxGeometry args={[8.8, 0.95, 1.1]} />
            <meshStandardMaterial map={walnutTex} color="#7a4e2c" roughness={0.78} />
          </mesh>
          <mesh position={[0, 6.25, -1.0]}>
            <boxGeometry args={[9.2, 0.22, 1.3]} />
            <meshStandardMaterial color="#d4af5c" metalness={0.74} roughness={0.28} />
          </mesh>
        </group>
      );

    case 'Zech':
      return (
        // Seven-Branched Golden Menorah & Twin Olive Trees (Zech 4)
        <group position={[0, 0, -12]}>
          <mesh position={[0, 2.5, -1.0]} castShadow>
            <cylinderGeometry args={[0.14, 0.3, 5.0, 10]} />
            <meshStandardMaterial color="#d9b252" metalness={0.86} roughness={0.2} />
          </mesh>
          {[-2.1, -1.4, -0.7, 0.7, 1.4, 2.1].map((bx, i) => (
            <group key={bx}>
              <mesh position={[bx * 0.5, 2.6 + Math.abs(bx) * 0.35, -1.0]} rotation={[0, 0, bx < 0 ? 0.55 : -0.55]}>
                <cylinderGeometry args={[0.07, 0.08, Math.abs(bx) * 1.1 + 1.0, 8]} />
                <meshStandardMaterial color="#d9b252" metalness={0.85} roughness={0.22} />
              </mesh>
              <mesh position={[bx, 4.9 - Math.abs(i - 2.5) * 0.08, -1.0]}>
                <sphereGeometry args={[0.2, 10, 10]} />
                <meshStandardMaterial color="#fff3cf" emissive="#ffb845" emissiveIntensity={2.0} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 5.1, -1.0]}>
            <sphereGeometry args={[0.24, 10, 10]} />
            <meshStandardMaterial color="#fff5d6" emissive="#ffb845" emissiveIntensity={2.1} />
          </mesh>
        </group>
      );

    case 'Mal':
      return (
        // Rising Sun of Righteousness Golden Disk Behind Twin Sanctuary Columns
        <group position={[0, 0, -13]}>
          <mesh position={[0, 4.8, -3.5]}>
            <circleGeometry args={[3.6, 36]} />
            <meshStandardMaterial color="#fff0c4" emissive="#f5be58" emissiveIntensity={1.5} side={THREE.DoubleSide} />
          </mesh>
          {[-3.4, 3.4].map((x) => (
            <mesh key={x} position={[x, 2.8, 0.5]} castShadow>
              <cylinderGeometry args={[0.3, 0.36, 5.6, 14]} />
              <meshStandardMaterial color="#e6dac4" roughness={0.5} />
            </mesh>
          ))}
        </group>
      );

    default:
      return null;
  }
}
