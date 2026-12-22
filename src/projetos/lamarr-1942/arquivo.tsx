// lamarr-1942 · capítulo 3: a patente é carimbada, vai para a gaveta e a gaveta fecha.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Brilho, D, L, Particulas, V3, eio, eo, lerp} from '../seca-1877/base';
import {Antheil, Facho, Hedy, OURO, ROSA, RUIM, TURQ, caixa, junta, luz, rim, tela, torno} from './kit';

export const XG = 3000;
const CW = 2.7, CH = 1.75; // módulo da gaveta

const folha = () => tela(900, 1240, (x) => {
	x.fillStyle = '#f3e6cd'; x.fillRect(0, 0, 900, 1240);
	x.strokeStyle = '#5a3048'; x.lineWidth = 6; x.strokeRect(34, 34, 832, 1172); x.lineWidth = 2; x.strokeRect(48, 48, 804, 1144);
	x.fillStyle = '#3a1a34'; x.textAlign = 'center';
	x.font = '900 104px Poppins, Arial'; x.fillText('PATENTE', 450, 170);
	x.font = '800 62px Poppins, Arial'; x.fillText('Nº 2.292.387', 450, 250);
	x.fillRect(120, 282, 660, 5);
	x.font = '700 44px Poppins, Arial'; x.fillText('SISTEMA SECRETO', 450, 350); x.fillText('DE COMUNICAÇÃO', 450, 404);
	x.font = '800 54px Poppins, Arial'; x.fillText('11 AGO 1942', 450, 1150);
	x.strokeStyle = '#3a1a34'; x.lineWidth = 5;
	for (const [cx, cy] of [[250, 560], [650, 560]]) { x.beginPath(); x.arc(cx, cy, 78, 0, 7); x.stroke(); x.beginPath(); x.arc(cx, cy, 20, 0, 7); x.stroke(); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; x.beginPath(); x.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20); x.lineTo(cx + Math.cos(a) * 78, cy + Math.sin(a) * 78); x.stroke(); } }
	x.strokeRect(250, 482, 400, 0); x.beginPath(); x.moveTo(250, 638); x.lineTo(650, 638); x.stroke();
	for (let i = 0; i < 26; i++) x.fillRect(290 + (i % 13) * 25, 520 + ((i * 7) % 6) * 16, 14, 9);
	for (let i = 0; i < 9; i++) { x.globalAlpha = 0.4; x.fillRect(110, 720 + i * 38, i % 3 === 2 ? 430 : 680, 9); }
});
const marca = (txt: string, cor: string) => tela(800, 260, (x) => {
	x.clearRect(0, 0, 800, 260); x.strokeStyle = cor; x.lineWidth = 16; x.beginPath(); x.roundRect(14, 14, 772, 232, 26); x.stroke();
	x.fillStyle = cor; x.font = '900 138px Poppins, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 400, 140, 720);
});

const Carimbo: React.FC<{s: number; em: number; pos: V3; cor: string}> = ({s, em, pos, cor}) => {
	const g = useMemo(() => ({cabo: torno([[0.02, 1.5], [0.2, 1.46], [0.26, 1.3], [0.16, 1.08], [0.1, 0.8], [0.13, 0.45], [0.3, 0.3]], 30).rotateX(Math.PI / 2), base: caixa([0, 0, 0.17], [1.5, 0.55, 0.3])}), []);
	const d = s < em ? 3.6 * (1 - Math.pow(L((s - em + 0.4) / 0.4), 3)) : 4.6 * eio((s - em - 0.1) / 0.5);
	if (s < em - 0.4 || s > em + 0.6) return null;
	const f = d * 0.55;
	return <group position={[pos[0] + f * 1.1, pos[1] - f * 1.2, pos[2] + d * 0.6 + 0.02]} rotation={[0.1 + f * 0.16, 0.1 + f * 0.2, 0.14]}><mesh geometry={g.cabo} material={rim('#6a2a24', OURO, 0.8, 2)} /><mesh geometry={g.base} material={rim('#3a2030', cor, 1.1, 2)} /></group>;
};

export const Arquivo: React.FC<{s: number; T: D}> = ({s, T}) => {
	const t = useMemo(() => ({folha: folha(), ok: marca('APROVADA', '#0a8f7c'), nao: marca('SEM USO', '#d0142c')}), []);
	const g = useMemo(() => {
		const frente: THREE.BufferGeometry[] = [], alca: THREE.BufferGeometry[] = [], rot: THREE.BufferGeometry[] = [], corpo: THREE.BufferGeometry[] = [];
		for (let c = -3; c <= 3; c++) {
			corpo.push(caixa([c * CW, 5.2, -1.6], [CW - 0.05, 10.6, 2.7]));
			for (let l = 0; l < 6; l++) if (!(c === 0 && l === 1)) {
				const y = 0.95 + l * CH;
				frente.push(caixa([c * CW, y, -0.17], [CW - 0.28, CH - 0.18, 0.16])); alca.push(caixa([c * CW, y - 0.28, -0.02], [0.8, 0.1, 0.14])); rot.push(caixa([c * CW, y + 0.26, -0.07], [0.95, 0.4, 0.04]));
			}
		}
		const h = CH - 0.18, w = CW - 0.28;
		return {
			frente: junta(frente), alca: junta(alca), rot: junta(rot), corpo: junta(corpo),
			buraco: caixa([0, 0.95 + CH, -0.235], [w, h, 0.02]),
			gav: junta([caixa([0, 0, 0], [w, h, 0.16]), caixa([-w / 2 + 0.05, -0.08, -1.3], [0.06, h - 0.2, 2.5]), caixa([w / 2 - 0.05, -0.08, -1.3], [0.06, h - 0.2, 2.5]), caixa([0, -h / 2 + 0.05, -1.3], [w - 0.06, 0.06, 2.5])]),
			alca1: caixa([0, -0.28, 0.15], [0.8, 0.1, 0.14]), rot1: caixa([0, 0.26, 0.1], [0.95, 0.4, 0.04]),
			pastas: junta([0, 1, 2, 3, 4].map((i) => caixa([0, 0, -1.6 - i * 0.2], [w - 0.3, 1.0 + (i % 2) * 0.12, 0.03]))),
		};
	}, []);
	const cai = eio((s - T.ideia2 + 0.1) / 0.75), fecha = Math.pow(L((s - T.gaveta + 0.12) / 0.3), 2), abre = eio((s - T.soq) / 0.7) * (1 - fecha), yG = 0.95 + CH;
	const arco = Math.sin(cai * Math.PI) * 1.4, zF = lerp(3.4, 0.2, cai) - (fecha > 0 ? fecha * 2.2 : 0), treme = s > T.gaveta + 0.18 ? Math.exp(-(s - T.gaveta - 0.18) * 9) * Math.sin(s * 70) * 0.05 : 0;
	const bate = (em: number) => (s > em ? 1 + 0.35 * (1 - eo((s - em) / 0.16)) : 0);
	return (
		<group position={[XG, 0, 0]}>
			<hemisphereLight args={['#8a80d0', '#1a0c1c', 1.0]} />
			<directionalLight position={[-4, 9, 12]} intensity={1.7} color="#ffe6cc" />
			<pointLight position={[0, 5, 5]} intensity={30} distance={12} color={fecha > 0.9 ? RUIM : TURQ} />
			<mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#150e22" roughness={0.35} metalness={0.4} /></mesh>
			<mesh geometry={g.corpo} material={rim('#1b2238', TURQ, 0.4, 2.2)} />
			<mesh geometry={g.frente}><meshStandardMaterial color="#2f4060" roughness={0.45} metalness={0.45} /></mesh>
			<mesh geometry={g.alca}><meshStandardMaterial color="#d8b070" roughness={0.3} metalness={0.7} /></mesh>
			<mesh geometry={g.rot}><meshStandardMaterial color="#c9b896" roughness={0.8} /></mesh>
			<mesh geometry={g.buraco}><meshBasicMaterial color="#05030a" /></mesh>
			<group position={[treme, yG, -0.17 + abre * 2.5]}>
				<mesh geometry={g.gav}><meshStandardMaterial color="#45608c" roughness={0.4} metalness={0.45} side={THREE.DoubleSide} /></mesh>
				<mesh geometry={g.alca1}><meshStandardMaterial color="#ffd080" roughness={0.3} metalness={0.7} /></mesh>
				<mesh geometry={g.rot1}><meshStandardMaterial color="#f0dfba" emissive={RUIM} emissiveIntensity={fecha * 0.9} /></mesh>
				{abre > 0.05 && <mesh geometry={g.pastas}><meshStandardMaterial color="#c8a468" roughness={0.9} /></mesh>}
			</group>
			{s < T.gaveta + 0.12 && (
				<group position={[0, lerp(4.9, yG + 0.3, cai) + arco, zF + 1.0]} rotation={[-0.05 - cai * 0.1, Math.sin(s * 1.1) * 0.1 * (1 - cai) , Math.sin(s * 0.9) * 0.02]} scale={lerp(1, 0.42, cai)}>
					<mesh><boxGeometry args={[3.0, 4.13, 0.03]} /><meshStandardMaterial color="#e8d8b8" /></mesh>
					<mesh position={[0, 0, 0.02]}><planeGeometry args={[3.0, 4.13]} /><meshBasicMaterial map={t.folha} color={[0.8, 0.8, 0.8]} /></mesh>
					{s > T.aprovada && <mesh position={[0.1, -0.75, 0.035]} rotation={[0, 0, 0.16]} scale={bate(T.aprovada)}><planeGeometry args={[2.3, 0.75]} /><meshBasicMaterial map={t.ok} transparent toneMapped={false} /></mesh>}
					{s > T.nao1 && <mesh position={[-0.1, 0.35, 0.045]} rotation={[0, 0, -0.14]} scale={bate(T.nao1)}><planeGeometry args={[2.5, 0.8]} /><meshBasicMaterial map={t.nao} transparent toneMapped={false} /></mesh>}
					<Carimbo s={s} em={T.aprovada} pos={[0.1, -0.75, 0.03]} cor={TURQ} />
					<Carimbo s={s} em={T.nao1} pos={[-0.1, 0.35, 0.03]} cor={RUIM} />
				</group>
			)}
			{s > T.gaveta + 0.15 && <Brilho pos={[0, yG, 0.6]} tam={5} cor={RUIM} op={0.7 * (1 - L((s - T.gaveta - 0.15) / 0.8)) + 0.12} />}
			{/* os dois diante do arquivo, sem nada nas mãos */}
			<group visible={s > T.gaveta - 0.3}><Hedy s={s} pos={[-1.75, 0, 3.4]} rot={2.7} cor={ROSA} /><Antheil s={s} pos={[1.75, 0, 3.4]} rot={Math.PI + 0.35} cor={TURQ} /></group>
			<Facho de={[0, 12, 5]} ate={[0, 1.5, 0.4]} r={2.7} cor={OURO} op={0.3} />
			<Particulas s={s} n={170} caixa={[[-6, 0, 0], [6, 11, 12]]} cor={OURO} tam={0.05} vel={[0.08, -0.12, 0]} op={0.65} />
		</group>
	);
};
