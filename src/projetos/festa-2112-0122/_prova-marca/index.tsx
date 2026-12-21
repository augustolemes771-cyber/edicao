// TEMPORÁRIO (prova das peças de marca; apagar depois). Base com o zoom do corte + as três peças nas janelas.
import React from 'react';
import {AbsoluteFill, Composition, OffthreadVideo, Sequence, registerRoot, staticFile, useCurrentFrame} from 'remotion';
import {pecas} from '../pecas-marca';
import {enquadramento} from '../pecas-base';
import type {CenaPeca} from '../../../pecas/peca';

const q = (b: number) => Math.round((b * 40) / 3);
const JANELAS: [string, number, number][] = [
	['festaNome', 2, 4], ['festaNome', 20, 26], ['festaNome', 117, 128],
	['festaCoroa', 4, 6], ['festaCoroa', 15.5, 16], ['festaCoroa', 120, 121.5],
	['festaLogo', 4, 6], ['festaLogo', 120, 128],
];
const Base: React.FC = () => {
	const f = useCurrentFrame();
	const c = enquadramento(f);
	return (
		<AbsoluteFill style={{transform: `translate(${c.tx}px, ${c.ty}px) scale(${c.s})`, filter: 'contrast(1.06) saturate(1.12)'}}>
			<OffthreadVideo src={staticFile('projetos/festa-2112-0122/prova.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
		</AbsoluteFill>
	);
};
const Prova: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<Base />
		{JANELAS.map(([nome, b0, b1], i) => {
			const P = pecas[nome];
			const de = q(b0) / 30;
			const cena = {tipo: 'peca', nome, de, ate: q(b1) / 30, modo: 'sobre', dados: {fundo: false}} as unknown as CenaPeca;
			return (
				<Sequence key={i} from={q(b0)} durationInFrames={q(b1) - q(b0)}>
					<P cena={cena} />
				</Sequence>
			);
		})}
	</AbsoluteFill>
);
registerRoot(() => <Composition id="Prova" component={Prova} durationInFrames={1707} fps={30} width={1080} height={1920} />);
