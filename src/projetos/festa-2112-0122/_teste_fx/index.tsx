import React from 'react';
import {AbsoluteFill, Composition, Img, Sequence, registerRoot, staticFile} from 'remotion';
import {pecas} from '../pecas-fx';
import plano from '../cortes.json';

const T: React.FC<{q: number; nome: string; de: number; ate: number}> = ({q, nome, de, ate}) => {
	const c = (plano.cortes as any[]).find((x) => q >= x.q0 && q < x.q1);
	const t = (q - c.q0) / (c.q1 - c.q0);
	const z = (c.zoom.z0 ?? 1) + ((c.zoom.z1 ?? c.zoom.z0 ?? 1) - (c.zoom.z0 ?? 1)) * t;
	const P = pecas[nome];
	const d = (de * 60) / 135, a = (ate * 60) / 135;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${c.foco[0] * 100}% ${c.foco[1] * 100}%`}}>
				<Img src={staticFile(`f${q}.jpg`)} style={{width: '100%', height: '100%'}} />
			</AbsoluteFill>
			<Sequence from={Math.round(d * 30)} durationInFrames={Math.round((a - d) * 30)}>
				<P cena={{tipo: 'peca', nome, de: d, ate: a, modo: 'sobre'} as any} />
			</Sequence>
		</AbsoluteFill>
	);
};
registerRoot(() => <Composition id="t" component={T} width={1080} height={1920} fps={30} durationInFrames={1707} defaultProps={{q: 0, nome: 'festaOnda', de: 0, ate: 1}} />);
