import React from 'react';
import * as THREE from 'three';

export interface LandmarkSharedProps {
  accentColor: string;
  flagstoneTex: THREE.CanvasTexture;
  barkTex: THREE.CanvasTexture;
  leafTex: THREE.CanvasTexture;
  walnutTex: THREE.CanvasTexture;
}

/**
 * 17 bespoke Bible-accurate centerpiece landmarks for the
 * Pentateuch (Gen–Deut) and Historical Books (Josh–Esth).
 */
export function renderPentateuchHistoryLandmark(
  osis: string,
  { accentColor, flagstoneTex, barkTex, leafTex, walnutTex }: LandmarkSharedProps,
): React.ReactNode | null {
  switch (osis) {
    case 'Gen':
      return (
        // Creation Tree of Life + Covenant Rainbow + Noah's Ark hull crest on distant mound
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 0.25, 0]} receiveShadow>
            <cylinderGeometry args={[3.2, 4.2, 0.5, 22]} />
            <meshStandardMaterial color="#466b34" roughness={0.95} />
          </mesh>
          <mesh position={[0, 2.2, 0]} castShadow>
            <cylinderGeometry args={[0.45, 0.78, 4.2, 12]} />
            <meshStandardMaterial map={barkTex} color="#6b4c34" roughness={0.92} />
          </mesh>
          {[
            [0, 5.2, 0, 2.5, 1.35, '#5b9140'],
            [-1.7, 4.5, 0.8, 1.6, 1.0, '#4d7f35'],
            [1.7, 4.6, -0.7, 1.6, 1.0, '#6aa049'],
          ].map(([x, y, z, sx, sy, c], i) => (
            <mesh key={i} position={[x as number, y as number, z as number]} scale={[sx as number, sy as number, sx as number]} castShadow>
              <icosahedronGeometry args={[1, 2]} />
              <meshStandardMaterial map={leafTex} color={c as string} roughness={0.8} />
            </mesh>
          ))}
          {/* 3-Band Covenant Rainbow Arc */}
          {(['#d45d5d', '#e8b954', '#589cc4'] as const).map((col, i) => (
            <mesh key={col} position={[0, 2.0, -4.5]}>
              <torusGeometry args={[8.4 - i * 0.32, 0.14, 8, 36, Math.PI]} />
              <meshBasicMaterial color={col} transparent opacity={0.48} />
            </mesh>
          ))}
          {/* Distant Noah's Ark Cedar Hull Silhouette */}
          <group position={[-6.5, 1.2, -3.5]} rotation={[0, 0.25, 0]}>
            <mesh castShadow>
              <boxGeometry args={[4.4, 1.5, 1.5]} />
              <meshStandardMaterial map={walnutTex} color="#5e3b22" roughness={0.86} />
            </mesh>
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[4.1, 0.35, 1.1]} />
              <meshStandardMaterial color="#754c2c" roughness={0.84} />
            </mesh>
          </group>
        </group>
      );

    case 'Exod':
      return (
        // Parted Red Sea Walls + Burning Bush + Mount Sinai Covenant Flame
        <group position={[0, 0, -13]}>
          {/* Twin Towering Parted Sea Walls */}
          {[-5.6, 5.6].map((wx) => (
            <mesh key={wx} position={[wx, 2.6, 2.2]} castShadow>
              <boxGeometry args={[2.2, 5.2, 8.5]} />
              <meshStandardMaterial color="#2a728f" roughness={0.22} metalness={0.2} transparent opacity={0.82} />
            </mesh>
          ))}
          {/* Sinai Peak */}
          <mesh position={[0, 4.6, -2.5]} castShadow>
            <coneGeometry args={[6.4, 9.2, 9]} />
            <meshStandardMaterial color="#b37848" roughness={0.92} />
          </mesh>
          <mesh position={[0, 9.3, -2.5]}>
            <sphereGeometry args={[0.9, 12, 12]} />
            <meshStandardMaterial color="#ffeaad" emissive="#ff9930" emissiveIntensity={2.1} />
          </mesh>
          {/* Burning Bush */}
          <group position={[-2.8, 0.45, 5.5]}>
            <mesh>
              <icosahedronGeometry args={[0.75, 1]} />
              <meshStandardMaterial color="#3c612d" emissive="#ff7b24" emissiveIntensity={0.85} roughness={0.7} />
            </mesh>
            <pointLight position={[0, 0.6, 0]} intensity={2.2} distance={10} color="#ff9d42" />
          </group>
        </group>
      );

    case 'Lev':
      return (
        // Tabernacle Courtyard, Brazen Altar, Laver & Pillar of Cloud
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 1.15, -3.5]} castShadow>
            <boxGeometry args={[12.8, 2.3, 0.24]} />
            <meshStandardMaterial color="#ede2c9" roughness={0.86} />
          </mesh>
          {[-6.4, 6.4].map((x) => (
            <mesh key={x} position={[x, 1.15, 0]} castShadow>
              <boxGeometry args={[0.24, 2.3, 7.2]} />
              <meshStandardMaterial color="#ede2c9" roughness={0.86} />
            </mesh>
          ))}
          <mesh position={[0, 2.0, -0.6]} castShadow>
            <boxGeometry args={[5.4, 4.0, 3.6]} />
            <meshStandardMaterial color="#354873" roughness={0.76} />
          </mesh>
          <mesh position={[0, 4.18, -0.6]} castShadow>
            <boxGeometry args={[5.9, 0.42, 4.0]} />
            <meshStandardMaterial color="#d4af5c" metalness={0.7} roughness={0.28} />
          </mesh>
          {/* Brazen Altar */}
          <mesh position={[0, 0.55, 2.6]} castShadow>
            <boxGeometry args={[1.9, 1.1, 1.9]} />
            <meshStandardMaterial color="#9c6d32" metalness={0.62} roughness={0.36} />
          </mesh>
          <mesh position={[0, 1.15, 2.6]}>
            <cylinderGeometry args={[0.5, 0.62, 0.2, 12]} />
            <meshStandardMaterial color="#ffba4d" emissive="#ff7f24" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0, 8.2, -0.6]}>
            <cylinderGeometry args={[0.9, 1.65, 8.2, 16, 1, true]} />
            <meshBasicMaterial color="#fff3d0" transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
      );

    case 'Num':
      return (
        // 12 Tribal Standards Ring + Bronze Serpent Staff + Desert Pillar of Fire
        <group position={[0, 0, -12.5]}>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const r = 5.4;
            const bannerColors = ['#9c3b32', '#355c8a', '#c99f4c', '#4a7a4f'];
            return (
              <group key={i} position={[Math.cos(a) * r, 0, Math.sin(a) * r]}>
                <mesh position={[0, 1.8, 0]} castShadow>
                  <cylinderGeometry args={[0.06, 0.08, 3.6, 8]} />
                  <meshStandardMaterial color="#b38a42" metalness={0.68} roughness={0.32} />
                </mesh>
                <mesh position={[0.35, 3.1, 0]}>
                  <planeGeometry args={[0.7, 0.5]} />
                  <meshStandardMaterial color={bannerColors[i % 4]} side={THREE.DoubleSide} roughness={0.78} />
                </mesh>
              </group>
            );
          })}
          {/* Center Bronze Standard & Pillar of Fire */}
          <mesh position={[0, 2.5, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.14, 5.0, 10]} />
            <meshStandardMaterial color="#c48a3b" metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh position={[0, 4.9, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.08, 0.08, 1.8, 8]} />
            <meshStandardMaterial color="#c48a3b" metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh position={[0, 8.2, 0]}>
            <cylinderGeometry args={[0.6, 1.2, 6.2, 12, 1, true]} />
            <meshBasicMaterial color="#ffb45c" transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
      );

    case 'Deut':
      return (
        // Mount Nebo Overlook Terrace + Twin Engraved Stone Tablets of the Law
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 0.85, -1.5]} castShadow receiveShadow>
            <boxGeometry args={[10.5, 1.7, 6.2]} />
            <meshStandardMaterial map={flagstoneTex} color="#cbbba0" roughness={0.76} />
          </mesh>
          <group position={[0, 3.2, -1.8]}>
            {[-0.85, 0.85].map((tx) => (
              <mesh key={tx} position={[tx, 0, 0]} castShadow>
                <boxGeometry args={[1.38, 2.9, 0.34]} />
                <meshStandardMaterial color="#dcd2bc" roughness={0.62} />
              </mesh>
            ))}
            <mesh position={[0, 1.55, 0]}>
              <boxGeometry args={[3.4, 0.22, 0.44]} />
              <meshStandardMaterial color={accentColor} metalness={0.72} roughness={0.28} />
            </mesh>
          </group>
        </group>
      );

    case 'Josh':
      return (
        // Jericho Ramparts with Falling Wall Section & Seven Shofar Horn Posts
        <group position={[0, 0, -13]}>
          <mesh position={[-4.5, 2.4, 0]} castShadow>
            <boxGeometry args={[5.8, 4.8, 1.8]} />
            <meshStandardMaterial color="#cdbca0" roughness={0.86} />
          </mesh>
          <mesh position={[4.5, 2.4, 0]} castShadow>
            <boxGeometry args={[5.8, 4.8, 1.8]} />
            <meshStandardMaterial color="#cdbca0" roughness={0.86} />
          </mesh>
          {/* Breached central rubble opening */}
          {[-1.2, 0, 1.2].map((rx, i) => (
            <mesh key={rx} position={[rx, 0.55 + (i === 1 ? 0.3 : 0), 0.3]} rotation={[0.2, i * 0.6, 0.15]} castShadow>
              <dodecahedronGeometry args={[0.85, 0]} />
              <meshStandardMaterial color="#b39f82" roughness={0.92} />
            </mesh>
          ))}
          {/* 12 Memorial Stones of Jordan */}
          {Array.from({ length: 12 }, (_, i) => (
            <mesh key={i} position={[-3.3 + i * 0.6, 0.36, 4.2]} castShadow>
              <dodecahedronGeometry args={[0.32, 0]} />
              <meshStandardMaterial color="#8f8678" roughness={0.9} />
            </mesh>
          ))}
        </group>
      );

    case 'Judg':
      return (
        // Highland Stone Watchtower + Gideon's Circle of Clay Pitchers & Torches
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 3.6, -1.5]} castShadow>
            <cylinderGeometry args={[1.9, 2.5, 7.2, 8]} />
            <meshStandardMaterial color="#b8a589" roughness={0.88} />
          </mesh>
          <mesh position={[0, 7.4, -1.5]}>
            <cylinderGeometry args={[2.25, 2.1, 0.55, 8]} />
            <meshStandardMaterial color="#968166" roughness={0.85} />
          </mesh>
          {[-3.6, -1.8, 1.8, 3.6].map((tx) => (
            <group key={tx} position={[tx, 0, 2.5]}>
              <mesh position={[0, 0.65, 0]} castShadow>
                <cylinderGeometry args={[0.24, 0.18, 1.3, 10]} />
                <meshStandardMaterial color="#9e623c" roughness={0.78} />
              </mesh>
              <mesh position={[0, 1.48, 0]}>
                <sphereGeometry args={[0.22, 10, 10]} />
                <meshStandardMaterial color="#ffe49e" emissive="#ff8b2b" emissiveIntensity={1.9} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'Ruth':
      return (
        // Bethlehem Barley Harvest Fields + Tied Wheat Sheaves + Stone Arch Well
        <group position={[0, 0, -11.5]}>
          {[-5.6, -3.8, 3.8, 5.6].map((wx) => (
            <mesh key={wx} position={[wx, 0.45, 2.2]} castShadow>
              <boxGeometry args={[1.2, 0.9, 9.2]} />
              <meshStandardMaterial color="#dab755" roughness={0.9} />
            </mesh>
          ))}
          {/* Tied Golden Barley Sheaves */}
          {[-2.2, 0, 2.2].map((sx) => (
            <group key={sx} position={[sx, 0.9, -0.5]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.42, 0.62, 1.8, 10]} />
                <meshStandardMaterial color="#d4ae48" roughness={0.86} />
              </mesh>
              <mesh position={[0, 0.1, 0]}>
                <torusGeometry args={[0.46, 0.06, 6, 14]} />
                <meshStandardMaterial color="#8f652c" roughness={0.75} />
              </mesh>
            </group>
          ))}
          {/* Distant Bethlehem House Terrace */}
          <mesh position={[0, 1.8, -5.2]} castShadow>
            <boxGeometry args={[6.4, 3.6, 3.2]} />
            <meshStandardMaterial color="#ded2b8" roughness={0.74} />
          </mesh>
        </group>
      );

    case '1Sam':
      return (
        // Shiloh Sanctuary Pillars + Shepherd's Five Smooth Stones Cairn
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 0.25, -1.5]} receiveShadow>
            <boxGeometry args={[9.5, 0.5, 4.5]} />
            <meshStandardMaterial map={flagstoneTex} roughness={0.72} />
          </mesh>
          {[-3.4, -1.1, 1.1, 3.4].map((x) => (
            <mesh key={x} position={[x, 2.4, -1.5]} castShadow>
              <cylinderGeometry args={[0.24, 0.28, 4.2, 12]} />
              <meshStandardMaterial color="#dfd3bc" roughness={0.62} />
            </mesh>
          ))}
          {/* Five Smooth Stones Memorial */}
          {[-1.4, -0.7, 0, 0.7, 1.4].map((sx, i) => (
            <mesh key={sx} position={[sx, 0.22, 3.6 + (i % 2) * 0.4]} castShadow>
              <sphereGeometry args={[0.24, 12, 10]} />
              <meshStandardMaterial color="#8f897d" roughness={0.45} />
            </mesh>
          ))}
        </group>
      );

    case '2Sam':
      return (
        // City of David Royal Citadel & Golden Ark Canopy in Zion
        <group position={[0, 0, -13]}>
          <mesh position={[0, 2.8, -1.5]} castShadow>
            <boxGeometry args={[11.2, 5.6, 4.2]} />
            <meshStandardMaterial color="#ddd0b7" roughness={0.68} />
          </mesh>
          <mesh position={[0, 5.85, -1.5]} castShadow>
            <boxGeometry args={[11.8, 0.5, 4.6]} />
            <meshStandardMaterial color={accentColor} metalness={0.68} roughness={0.3} />
          </mesh>
          {/* Golden Ark Pavilion in Foreground */}
          <mesh position={[0, 1.1, 2.8]} castShadow>
            <boxGeometry args={[2.1, 1.1, 1.25]} />
            <meshStandardMaterial color="#d9b252" metalness={0.82} roughness={0.22} />
          </mesh>
        </group>
      );

    case '1Kgs':
      return (
        // Solomon's Golden Temple Facade with Jachin & Boaz Bronze Pillars
        <group position={[0, 0, -13]}>
          <mesh position={[0, 0.4, 0]} receiveShadow>
            <boxGeometry args={[13.5, 0.8, 6.2]} />
            <meshStandardMaterial map={flagstoneTex} roughness={0.55} />
          </mesh>
          <mesh position={[0, 4.1, -1.5]} castShadow>
            <boxGeometry args={[9.4, 6.8, 3.8]} />
            <meshStandardMaterial color="#ebe0c8" roughness={0.48} />
          </mesh>
          <mesh position={[0, 7.65, -1.5]} castShadow>
            <boxGeometry args={[9.9, 0.42, 4.1]} />
            <meshStandardMaterial color="#d4af5c" metalness={0.78} roughness={0.24} />
          </mesh>
          {[-2.8, 2.8].map((px) => (
            <group key={px} position={[px, 0.8, 1.8]}>
              <mesh position={[0, 2.8, 0]} castShadow>
                <cylinderGeometry args={[0.38, 0.44, 5.6, 16]} />
                <meshStandardMaterial color="#c99f4c" metalness={0.78} roughness={0.24} />
              </mesh>
              <mesh position={[0, 5.9, 0]}>
                <sphereGeometry args={[0.52, 12, 12]} />
                <meshStandardMaterial color="#d9b45a" metalness={0.8} roughness={0.22} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case '2Kgs':
      return (
        // Mount Carmel Altar + Ascending Chariot of Fire Ring
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 0.65, 1.2]} castShadow>
            <boxGeometry args={[3.4, 1.3, 3.4]} />
            <meshStandardMaterial color="#9e927f" roughness={0.86} />
          </mesh>
          <mesh position={[0, 1.55, 1.2]}>
            <coneGeometry args={[1.1, 1.8, 8]} />
            <meshStandardMaterial color="#ffe49e" emissive="#ff7f24" emissiveIntensity={1.9} />
          </mesh>
          <pointLight position={[0, 2.6, 1.2]} intensity={3.2} distance={18} color="#ffaa4d" />
          {/* Ascending Golden Ring (Elijah's Whirlwind) */}
          {[3.8, 5.2, 6.6].map((ry, i) => (
            <mesh key={ry} position={[0, ry, -2.5]} rotation={[Math.PI * 0.42, 0, i * 0.3]}>
              <torusGeometry args={[2.1 - i * 0.35, 0.1, 8, 28]} />
              <meshStandardMaterial color="#ffcf70" emissive="#ff922e" emissiveIntensity={1.4} />
            </mesh>
          ))}
        </group>
      );

    case '1Chr':
      return (
        // Levitical Choir Amphitheater & Brass Harp Arch
        <group position={[0, 0, -12.5]}>
          {[0, 1, 2].map((tier) => (
            <mesh key={tier} position={[0, 0.25 + tier * 0.4, -tier * 1.1]} receiveShadow>
              <cylinderGeometry args={[6.4 - tier * 1.3, 6.7 - tier * 1.3, 0.45, 24, 1, false, Math.PI, Math.PI]} />
              <meshStandardMaterial map={flagstoneTex} color="#e2d6be" roughness={0.58} />
            </mesh>
          ))}
          <mesh position={[0, 3.5, -2.5]}>
            <torusGeometry args={[2.6, 0.16, 10, 32, Math.PI]} />
            <meshStandardMaterial color="#d4af5c" metalness={0.8} roughness={0.22} />
          </mesh>
          {[-1.5, -0.75, 0, 0.75, 1.5].map((sx) => (
            <mesh key={sx} position={[sx, 3.5, -2.5]}>
              <cylinderGeometry args={[0.025, 0.025, 2.5, 6]} />
              <meshStandardMaterial color="#f5d988" metalness={0.85} roughness={0.2} />
            </mesh>
          ))}
        </group>
      );

    case '2Chr':
      return (
        // House of Prayer Golden Colonnade & Central Incense Altar
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 0.35, -1.5]} receiveShadow>
            <boxGeometry args={[12.5, 0.7, 5.4]} />
            <meshStandardMaterial map={flagstoneTex} roughness={0.55} />
          </mesh>
          {[-5, -2.5, 0, 2.5, 5].map((x) => (
            <mesh key={x} position={[x, 3.0, -3.2]} castShadow>
              <cylinderGeometry args={[0.26, 0.34, 4.8, 14]} />
              <meshStandardMaterial color="#e8dcc4" roughness={0.48} />
            </mesh>
          ))}
          <mesh position={[0, 5.6, -3.2]} castShadow>
            <boxGeometry args={[12.0, 0.55, 1.5]} />
            <meshStandardMaterial color="#d4af5c" metalness={0.74} roughness={0.26} />
          </mesh>
          <mesh position={[0, 1.1, 1.4]} castShadow>
            <boxGeometry args={[1.4, 1.4, 1.4]} />
            <meshStandardMaterial color="#c9a252" metalness={0.78} roughness={0.24} />
          </mesh>
        </group>
      );

    case 'Ezra':
      return (
        // Rebuilding Second Temple Foundation with Cut Limestone Blocks & Cedar Beams
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 0.6, -1.5]} castShadow receiveShadow>
            <boxGeometry args={[11.6, 1.2, 5.2]} />
            <meshStandardMaterial color="#dfd4bd" roughness={0.72} />
          </mesh>
          {/* Partially risen ashlar walls */}
          <mesh position={[-4.2, 2.1, -2.2]} castShadow>
            <boxGeometry args={[3.2, 2.0, 1.6]} />
            <meshStandardMaterial color="#d4c5ab" roughness={0.76} />
          </mesh>
          <mesh position={[4.2, 2.4, -2.2]} castShadow>
            <boxGeometry args={[3.2, 2.6, 1.6]} />
            <meshStandardMaterial color="#d4c5ab" roughness={0.76} />
          </mesh>
          {/* Stacked Lebanon Cedar Timbers */}
          {[-0.4, 0, 0.4].map((tz) => (
            <mesh key={tz} position={[0, 1.45, tz + 1.8]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.18, 0.18, 4.6, 10]} />
              <meshStandardMaterial map={barkTex} color="#754c2c" roughness={0.86} />
            </mesh>
          ))}
        </group>
      );

    case 'Neh':
      return (
        // Restored Jerusalem City Gate + Water Gate Reading Platform
        <group position={[0, 0, -13]}>
          <mesh position={[-4.2, 2.8, 0]} castShadow>
            <boxGeometry args={[5.2, 5.6, 2.2]} />
            <meshStandardMaterial color="#cfc0a4" roughness={0.82} />
          </mesh>
          <mesh position={[4.2, 2.8, 0]} castShadow>
            <boxGeometry args={[5.2, 5.6, 2.2]} />
            <meshStandardMaterial color="#cfc0a4" roughness={0.82} />
          </mesh>
          <mesh position={[0, 5.0, 0]} castShadow>
            <boxGeometry args={[4.4, 1.4, 2.2]} />
            <meshStandardMaterial color="#c4b294" roughness={0.82} />
          </mesh>
          {/* Wooden Platform for Ezra Reading the Law (Neh 8) */}
          <mesh position={[0, 0.65, 3.8]} castShadow>
            <boxGeometry args={[3.8, 1.3, 2.2]} />
            <meshStandardMaterial map={walnutTex} color="#5c3b23" roughness={0.74} />
          </mesh>
        </group>
      );

    case 'Esth':
      return (
        // Persian Palace of Susa — Lapis Columns, Crimson Royal Curtains & Reflecting Pool
        <group position={[0, 0, -13]}>
          {[-4.8, -1.8, 1.8, 4.8].map((px) => (
            <group key={px} position={[px, 0, -1.2]}>
              <mesh position={[0, 3.1, 0]} castShadow>
                <cylinderGeometry args={[0.28, 0.34, 6.2, 14]} />
                <meshStandardMaterial color="#254c8a" roughness={0.44} metalness={0.22} />
              </mesh>
              <mesh position={[0, 6.3, 0]}>
                <boxGeometry args={[0.92, 0.55, 0.92]} />
                <meshStandardMaterial color="#d4af5c" metalness={0.78} roughness={0.24} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 6.65, -1.2]} castShadow>
            <boxGeometry args={[11.6, 0.5, 1.4]} />
            <meshStandardMaterial color="#d4af5c" metalness={0.72} roughness={0.26} />
          </mesh>
          {/* Crimson Royal Tapestry */}
          <mesh position={[0, 3.4, -2.0]}>
            <planeGeometry args={[3.4, 5.4]} />
            <meshStandardMaterial color="#7d2228" side={THREE.DoubleSide} roughness={0.8} />
          </mesh>
        </group>
      );

    default:
      return null;
  }
}
