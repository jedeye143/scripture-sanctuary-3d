import React from 'react';
import * as THREE from 'three';
import type { LandmarkSharedProps } from './pentateuchHistoryLandmarks';

/**
 * 27 bespoke Bible-accurate centerpiece landmarks for the
 * New Testament (Matt–Rev).
 */
export function renderNewTestamentLandmark(
  osis: string,
  { accentColor, flagstoneTex, barkTex, leafTex, walnutTex }: LandmarkSharedProps,
): React.ReactNode | null {
  switch (osis) {
    case 'Matt':
      return (
        // Sermon on the Mount Terraced Hillside & Guiding Star of Bethlehem
        <group position={[0, 0, -13]}>
          {[0, 1, 2].map((t) => (
            <mesh key={t} position={[0, 0.4 + t * 0.75, -t * 1.8]} receiveShadow castShadow>
              <cylinderGeometry args={[7.4 - t * 1.6, 8.2 - t * 1.6, 0.8, 22]} />
              <meshStandardMaterial color={t === 2 ? '#598744' : '#4a7538'} roughness={0.9} />
            </mesh>
          ))}
          <mesh position={[0, 6.2, -3.6]}>
            <octahedronGeometry args={[0.78, 0]} />
            <meshStandardMaterial color="#fff6d6" emissive="#f5c962" emissiveIntensity={2.0} />
          </mesh>
          <pointLight position={[0, 6.2, -3.0]} intensity={2.8} distance={20} color="#ffe8ad" />
        </group>
      );

    case 'Mark':
      return (
        // Galilean Fishing Boat & Timber Pier Crossing Calmed Waves
        <group position={[0, 0, -11]}>
          <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.2, 0.22, 9.6]} />
            <meshStandardMaterial map={walnutTex} color="#6b4a30" roughness={0.82} />
          </mesh>
          <group position={[3.2, 0.4, -1.6]} rotation={[0, 0.42, 0]}>
            <mesh castShadow>
              <boxGeometry args={[1.55, 0.55, 3.6]} />
              <meshStandardMaterial map={walnutTex} color="#593a24" roughness={0.84} />
            </mesh>
            <mesh position={[0, 1.6, 0]}>
              <cylinderGeometry args={[0.06, 0.08, 2.8, 8]} />
              <meshStandardMaterial color="#422a19" roughness={0.86} />
            </mesh>
            <mesh position={[0, 1.75, 0.42]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[1.7, 1.35]} />
              <meshStandardMaterial color="#f5ebda" side={THREE.DoubleSide} roughness={0.8} />
            </mesh>
          </group>
        </group>
      );

    case 'Luke':
      return (
        // Emmaus Village Archway & Warm Hospitality Bread Table
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 2.8, -2.0]} castShadow>
            <boxGeometry args={[8.4, 5.6, 2.8]} />
            <meshStandardMaterial color="#e0d2b8" roughness={0.68} />
          </mesh>
          <mesh position={[0, 1.4, -0.55]}>
            <boxGeometry args={[2.6, 2.8, 0.25]} />
            <meshStandardMaterial color="#ffdf9e" emissive="#e8a94a" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[0, 0.6, 2.6]} castShadow>
            <boxGeometry args={[2.6, 0.85, 1.2]} />
            <meshStandardMaterial map={walnutTex} color="#5c3b23" roughness={0.74} />
          </mesh>
        </group>
      );

    case 'John':
      return (
        // Sanctuary of the Eternal Light — Luminous Crystal Cross & Reflecting Pool
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 0.06, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[3.8, 32]} />
            <meshStandardMaterial color="#4c9bb8" roughness={0.1} metalness={0.38} />
          </mesh>
          <mesh position={[0, 4.0, -1.5]}>
            <boxGeometry args={[0.42, 7.6, 0.42]} />
            <meshStandardMaterial color="#fff8e3" emissive="#f5d178" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0, 5.1, -1.5]}>
            <boxGeometry args={[4.4, 0.42, 0.42]} />
            <meshStandardMaterial color="#fff8e3" emissive="#f5d178" emissiveIntensity={1.6} />
          </mesh>
          <pointLight position={[0, 5.0, 0.5]} intensity={3.2} distance={22} color="#ffebc2" />
        </group>
      );

    case 'Acts':
      return (
        // Upper Room Colonnade with Tongues of Pentecost Flame & Harbor Mast
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 2.4, -2.0]} castShadow>
            <boxGeometry args={[10.4, 4.8, 3.6]} />
            <meshStandardMaterial color="#dfd3bc" roughness={0.62} />
          </mesh>
          {[-3.2, -1.6, 0, 1.6, 3.2].map((fx) => (
            <mesh key={fx} position={[fx, 5.45, -0.5]}>
              <coneGeometry args={[0.24, 0.9, 8]} />
              <meshStandardMaterial color="#ffe49e" emissive="#ff8024" emissiveIntensity={2.0} />
            </mesh>
          ))}
        </group>
      );

    case 'Rom':
      return (
        // Grand Roman Travertine Triumphal Arch
        <group position={[0, 0, -13]}>
          {[-3.4, 3.4].map((x) => (
            <mesh key={x} position={[x, 3.5, 0]} castShadow>
              <boxGeometry args={[2.8, 7.0, 2.2]} />
              <meshStandardMaterial color="#e4d7c0" roughness={0.54} />
            </mesh>
          ))}
          <mesh position={[0, 6.4, 0]} castShadow>
            <boxGeometry args={[10.4, 2.0, 2.3]} />
            <meshStandardMaterial color="#d8cab1" roughness={0.5} />
          </mesh>
          <mesh position={[0, 4.35, 0]}>
            <torusGeometry args={[2.0, 0.44, 12, 28, Math.PI]} />
            <meshStandardMaterial color="#e8dcc6" roughness={0.5} />
          </mesh>
        </group>
      );

    case '1Cor':
      return (
        // Corinthian Fluted Colonnade Overlooking Aegean Water
        <group position={[0, 0, -12.5]}>
          {[-4.5, -2.25, 0, 2.25, 4.5].map((x) => (
            <group key={x} position={[x, 0, -1.2]}>
              <mesh position={[0, 2.7, 0]} castShadow>
                <cylinderGeometry args={[0.24, 0.3, 5.4, 16]} />
                <meshStandardMaterial color="#eae2d2" roughness={0.48} />
              </mesh>
              <mesh position={[0, 5.55, 0]}>
                <boxGeometry args={[0.85, 0.4, 0.85]} />
                <meshStandardMaterial color="#d4af5c" metalness={0.72} roughness={0.28} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 5.9, -1.2]}>
            <boxGeometry args={[10.6, 0.36, 1.0]} />
            <meshStandardMaterial color="#dfd4be" roughness={0.5} />
          </mesh>
        </group>
      );

    case '2Cor':
      return (
        // Earthen Vessel Holding Radiant Treasure Light (2 Cor 4:7)
        <group position={[0, 0, -12]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[1.6, 1.9, 1.1, 14]} />
            <meshStandardMaterial map={flagstoneTex} color="#dfd2ba" roughness={0.62} />
          </mesh>
          <mesh position={[0, 2.1, 0]} castShadow>
            <cylinderGeometry args={[0.85, 1.15, 2.0, 14]} />
            <meshStandardMaterial color="#9e623c" roughness={0.78} />
          </mesh>
          <mesh position={[0, 3.6, 0]}>
            <sphereGeometry args={[0.72, 16, 16]} />
            <meshStandardMaterial color="#fff5d4" emissive="#f5c65c" emissiveIntensity={2.0} />
          </mesh>
          <pointLight position={[0, 3.8, 0.5]} intensity={3.2} distance={20} color="#ffe6a8" />
        </group>
      );

    case 'Gal':
      return (
        // Living Fruit-of-the-Spirit Olive Tree Inside Golden Liberty Ring
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 2.2, 0]} castShadow>
            <cylinderGeometry args={[0.4, 0.68, 4.4, 12]} />
            <meshStandardMaterial map={barkTex} color="#6b4d34" roughness={0.92} />
          </mesh>
          <mesh position={[0, 4.9, 0]} scale={[2.4, 1.3, 2.2]} castShadow>
            <icosahedronGeometry args={[1, 2]} />
            <meshStandardMaterial map={leafTex} color="#588c40" roughness={0.8} />
          </mesh>
          <mesh position={[0, 3.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[4.4, 0.14, 10, 36]} />
            <meshStandardMaterial color="#d4af5c" metalness={0.78} roughness={0.24} />
          </mesh>
        </group>
      );

    case 'Eph':
      return (
        // Cornerstone Sanctuary Arch ("Built on the Chief Cornerstone")
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 0.8, 0]} castShadow>
            <boxGeometry args={[2.2, 1.6, 2.2]} />
            <meshStandardMaterial color="#d4af5c" metalness={0.74} roughness={0.26} />
          </mesh>
          {[-4.2, 4.2].map((x) => (
            <mesh key={x} position={[x, 2.8, -1.2]} castShadow>
              <boxGeometry args={[1.4, 5.6, 1.4]} />
              <meshStandardMaterial color="#dfd4be" roughness={0.54} />
            </mesh>
          ))}
          <mesh position={[0, 5.4, -1.2]} castShadow>
            <boxGeometry args={[9.8, 0.72, 1.6]} />
            <meshStandardMaterial color="#e6dcc8" roughness={0.5} />
          </mesh>
        </group>
      );

    case 'Phil':
      return (
        // Joyful Riverside Garden Pergola With Hanging Blossom Garlands
        <group position={[0, 0, -12]}>
          {[-3.2, 3.2].map((x) => (
            <mesh key={x} position={[x, 2.1, -1.0]} castShadow>
              <cylinderGeometry args={[0.18, 0.22, 4.2, 10]} />
              <meshStandardMaterial color="#e8decb" roughness={0.55} />
            </mesh>
          ))}
          {[-1.8, -0.6, 0.6, 1.8].map((bx) => (
            <mesh key={bx} position={[bx, 4.2, -1.0]}>
              <boxGeometry args={[0.22, 0.22, 3.6]} />
              <meshStandardMaterial color="#754c2c" roughness={0.78} />
            </mesh>
          ))}
          <mesh position={[0, 4.35, -1.0]} scale={[3.8, 0.5, 1.8]}>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color="#f0ccd4" roughness={0.78} />
          </mesh>
        </group>
      );

    case 'Col':
      return (
        // Celestial Armillary Sphere — "In Him All Things Hold Together"
        <group position={[0, 4.6, -12.5]}>
          <mesh rotation={[0.3, 0, 0]}>
            <torusGeometry args={[4.4, 0.14, 10, 42]} />
            <meshStandardMaterial color="#f5dc93" emissive="#d4af5c" emissiveIntensity={1.25} metalness={0.82} roughness={0.2} />
          </mesh>
          <mesh rotation={[1.1, 0.6, 0]}>
            <torusGeometry args={[3.4, 0.11, 10, 36]} />
            <meshStandardMaterial color="#a3d5e8" emissive="#4d94b3" emissiveIntensity={0.95} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.92, 18, 18]} />
            <meshStandardMaterial color="#fff8e3" emissive="#f5c962" emissiveIntensity={1.9} />
          </mesh>
        </group>
      );

    case '1Thess':
      return (
        // Coastal Dawn Watchtower & Beacon of Hope
        <group position={[0, 0, -13]}>
          <mesh position={[0, 3.8, -1.5]} castShadow>
            <cylinderGeometry args={[1.35, 2.0, 7.6, 12]} />
            <meshStandardMaterial color="#e6dcc6" roughness={0.6} />
          </mesh>
          <mesh position={[0, 8.2, -1.5]}>
            <sphereGeometry args={[0.75, 14, 14]} />
            <meshStandardMaterial color="#fff4cf" emissive="#ffbe4f" emissiveIntensity={2.1} />
          </mesh>
          <pointLight position={[0, 8.5, 0]} intensity={3.0} distance={24} color="#ffe09e" />
        </group>
      );

    case '2Thess':
      return (
        // Steadfast Twin Stone Anchors & Peace Arch
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 3.2, -1.5]}>
            <torusGeometry args={[3.5, 0.35, 10, 28, Math.PI]} />
            <meshStandardMaterial color="#dfd3bc" roughness={0.56} />
          </mesh>
          {[-2.2, 2.2].map((x) => (
            <mesh key={x} position={[x, 1.3, 1.2]} castShadow>
              <boxGeometry args={[1.0, 2.6, 1.0]} />
              <meshStandardMaterial color={accentColor} metalness={0.68} roughness={0.3} />
            </mesh>
          ))}
        </group>
      );

    case '1Tim':
      return (
        // Pastoral Study Rotunda & Oil Lamp Stand
        <group position={[0, 0, -12]}>
          <mesh position={[0, 0.25, -1.0]}>
            <cylinderGeometry args={[4.4, 4.8, 0.5, 16]} />
            <meshStandardMaterial map={flagstoneTex} roughness={0.58} />
          </mesh>
          <mesh position={[0, 1.8, -1.0]} castShadow>
            <cylinderGeometry args={[0.18, 0.35, 2.8, 12]} />
            <meshStandardMaterial color="#c9a252" metalness={0.78} roughness={0.26} />
          </mesh>
          <mesh position={[0, 3.35, -1.0]}>
            <sphereGeometry args={[0.38, 12, 12]} />
            <meshStandardMaterial color="#fff3cf" emissive="#f5bd54" emissiveIntensity={1.9} />
          </mesh>
        </group>
      );

    case '2Tim':
      return (
        // Victor's Laurel Arch & Radiant Scroll Pedestal ("Finished the Course")
        <group position={[0, 0, -12.5]}>
          <mesh position={[0, 3.2, -1.5]}>
            <torusGeometry args={[3.4, 0.22, 10, 32]} />
            <meshStandardMaterial color="#d4af5c" metalness={0.82} roughness={0.22} />
          </mesh>
          <mesh position={[0, 1.2, 1.2]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.24, 0.24, 2.2, 14]} />
            <meshStandardMaterial color="#f2e4c7" roughness={0.62} />
          </mesh>
        </group>
      );

    case 'Titus':
      return (
        // White-Washed Island Courtyard Arch of Crete
        <group position={[0, 0, -12]}>
          <mesh position={[0, 2.6, -1.8]} castShadow>
            <boxGeometry args={[9.2, 5.2, 2.2]} />
            <meshStandardMaterial color="#f2ece0" roughness={0.6} />
          </mesh>
          <mesh position={[0, 5.3, -1.8]}>
            <boxGeometry args={[9.6, 0.38, 2.5]} />
            <meshStandardMaterial color="#4682a3" roughness={0.5} />
          </mesh>
        </group>
      );

    case 'Phlm':
      return (
        // Intimate Courtyard Table of Brotherhood & Reconciliation
        <group position={[0, 0, -11.5]}>
          <mesh position={[0, 0.72, 0]} castShadow>
            <cylinderGeometry args={[2.1, 2.1, 0.2, 22]} />
            <meshStandardMaterial map={walnutTex} color="#5c3b23" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.36, 0]} castShadow>
            <cylinderGeometry args={[0.35, 0.55, 0.72, 12]} />
            <meshStandardMaterial color="#3a2518" roughness={0.72} />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <sphereGeometry args={[0.22, 10, 10]} />
            <meshStandardMaterial color="#fff3cf" emissive="#f5bd54" emissiveIntensity={1.6} />
          </mesh>
        </group>
      );

    case 'Heb':
      return (
        // Ascending Stairway & Golden Anchor of the Soul (Heb 6:19)
        <group position={[0, 0, -13]}>
          {[0, 1, 2, 3].map((s) => (
            <mesh key={s} position={[0, 0.35 + s * 0.55, -s * 1.1]} receiveShadow castShadow>
              <boxGeometry args={[6.4 - s * 0.6, 0.55, 1.4]} />
              <meshStandardMaterial color="#eae2d2" roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 4.4, -3.3]}>
            <boxGeometry args={[0.32, 3.6, 0.32]} />
            <meshStandardMaterial color="#d9b45a" metalness={0.86} roughness={0.2} />
          </mesh>
          <mesh position={[0, 3.3, -3.3]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[1.25, 0.16, 10, 22, Math.PI]} />
            <meshStandardMaterial color="#d9b45a" metalness={0.86} roughness={0.2} />
          </mesh>
        </group>
      );

    case 'Jas':
      return (
        // Courtyard Living-Water Well & Stone Mirror Basin (Jas 1:23)
        <group position={[0, 0, -11.5]}>
          <mesh position={[0, 0.7, 0]} castShadow>
            <cylinderGeometry args={[2.0, 2.2, 1.4, 16]} />
            <meshStandardMaterial color="#d8cbb2" roughness={0.62} />
          </mesh>
          <mesh position={[0, 1.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.65, 22]} />
            <meshStandardMaterial color="#5ca6ba" roughness={0.08} metalness={0.48} />
          </mesh>
        </group>
      );

    case '1Pet':
      return (
        // Rocky Shore Lighthouse Built of Living Stones
        <group position={[0, 0, -13]}>
          <mesh position={[0, 1.1, -1.5]} castShadow>
            <dodecahedronGeometry args={[3.4, 1]} />
            <meshStandardMaterial color="#6e7375" roughness={0.9} />
          </mesh>
          <mesh position={[0, 4.6, -1.5]} castShadow>
            <cylinderGeometry args={[1.05, 1.55, 5.8, 12]} />
            <meshStandardMaterial color="#ebe4d6" roughness={0.62} />
          </mesh>
          <mesh position={[0, 7.9, -1.5]}>
            <sphereGeometry args={[0.72, 14, 14]} />
            <meshStandardMaterial color="#fff5d4" emissive="#f5c65c" emissiveIntensity={2.1} />
          </mesh>
        </group>
      );

    case '2Pet':
      return (
        // Twin Horizon Ridges With Radiant Morning Day Star
        <group position={[0, 0, -13.5]}>
          <mesh position={[-4.5, 2.8, -1.5]} castShadow>
            <coneGeometry args={[5.2, 5.6, 8]} />
            <meshStandardMaterial color="#46586e" roughness={0.92} />
          </mesh>
          <mesh position={[4.5, 3.2, -1.5]} castShadow>
            <coneGeometry args={[5.5, 6.4, 8]} />
            <meshStandardMaterial color="#3c4d63" roughness={0.92} />
          </mesh>
          <mesh position={[0, 6.6, -2.5]}>
            <octahedronGeometry args={[0.88, 0]} />
            <meshStandardMaterial color="#fff8e1" emissive="#f5cf6e" emissiveIntensity={2.1} />
          </mesh>
        </group>
      );

    case '1John':
      return (
        // Circular Garden Pool of Light & Fellowship
        <group position={[0, 0, -12]}>
          <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[4.4, 32]} />
            <meshStandardMaterial color="#67b3bd" roughness={0.1} metalness={0.35} />
          </mesh>
          <mesh position={[0, 2.6, 0]}>
            <sphereGeometry args={[0.85, 18, 18]} />
            <meshStandardMaterial color="#fff9e6" emissive="#f5d47a" emissiveIntensity={1.85} />
          </mesh>
          <pointLight position={[0, 2.8, 0]} intensity={3.2} distance={22} color="#ffebc2" />
        </group>
      );

    case '2John':
      return (
        // Twin-Arch Walkway of Truth & Love
        <group position={[0, 0, -12.5]}>
          {[-2.4, 2.4].map((x) => (
            <mesh key={x} position={[x, 2.8, -1.2]}>
              <torusGeometry args={[2.2, 0.24, 10, 24, Math.PI]} />
              <meshStandardMaterial color="#ece2cf" roughness={0.54} />
            </mesh>
          ))}
        </group>
      );

    case '3John':
      return (
        // Open Hospitality Gazebo With Warm Welcome Lantern
        <group position={[0, 0, -12]}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 3.0, 2.0, Math.sin(a) * 3.0]} castShadow>
                <cylinderGeometry args={[0.14, 0.18, 4.0, 8]} />
                <meshStandardMaterial color="#e0d5be" roughness={0.55} />
              </mesh>
            );
          })}
          <mesh position={[0, 4.2, 0]} castShadow>
            <coneGeometry args={[3.6, 1.5, 6]} />
            <meshStandardMaterial color={accentColor} metalness={0.62} roughness={0.32} />
          </mesh>
        </group>
      );

    case 'Jude':
      return (
        // Unshakeable Bastion Shield Arch Under Starlight
        <group position={[0, 0, -13]}>
          <mesh position={[0, 3.2, -1.5]} castShadow>
            <boxGeometry args={[6.8, 6.4, 1.8]} />
            <meshStandardMaterial color="#424861" roughness={0.76} />
          </mesh>
          <mesh position={[0, 3.4, -0.5]}>
            <octahedronGeometry args={[1.25, 0]} />
            <meshStandardMaterial color="#f5dc93" emissive="#d4af5c" emissiveIntensity={1.4} />
          </mesh>
        </group>
      );

    case 'Rev':
      return (
        // The New Jerusalem — 12 Pearl-Gold Gates & Ascending Crystal Throne Spires
        <group position={[0, 0, -13.5]}>
          {[-6.8, -3.4, 0, 3.4, 6.8].map((nx, i) => {
            const h = i === 2 ? 12.6 : i === 1 || i === 3 ? 9.8 : 7.8;
            return (
              <group key={nx} position={[nx, 0, i === 2 ? -2.4 : i % 2 === 1 ? -1.2 : 0]}>
                <mesh position={[0, h / 2, 0]} castShadow>
                  <cylinderGeometry args={[0.32, 0.95 + (i === 2 ? 0.28 : 0), h, 8]} />
                  <meshStandardMaterial
                    color="#f9f2e4"
                    emissive="#f2cf78"
                    emissiveIntensity={i === 2 ? 0.58 : 0.32}
                    metalness={0.36}
                    roughness={0.18}
                  />
                </mesh>
                <mesh position={[0, h + 0.65, 0]}>
                  <octahedronGeometry args={[i === 2 ? 1.05 : 0.64, 0]} />
                  <meshStandardMaterial color="#fff8e1" emissive={accentColor} emissiveIntensity={1.75} />
                </mesh>
              </group>
            );
          })}
          <pointLight position={[0, 9.2, 2.0]} intensity={3.8} distance={28} color="#ffebb5" />
        </group>
      );

    default:
      return null;
  }
}
