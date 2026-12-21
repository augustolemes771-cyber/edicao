import React from 'react';
import {AbsoluteFill, Composition, registerRoot, Sequence} from 'remotion';
import {pecas} from '../pecas-base';
const B = pecas.festaBase, T = pecas.festaTransicoes;
const Teste: React.FC<{q: number}> = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<Sequence from={0} durationInFrames={1707}><B cena={{tipo: 'peca', nome: 'festaBase', de: 0, ate: 1707 / 30, modo: 'cheia'} as any} /></Sequence>
		<Sequence from={47} durationInFrames={1660}><T cena={{tipo: 'peca', nome: 'festaTransicoes', de: 47 / 30, ate: 1707 / 30, modo: 'sobre'} as any} /></Sequence>
	</AbsoluteFill>
);
registerRoot(() => <Composition id="t" component={Teste} width={1080} height={1920} fps={30} durationInFrames={1707} defaultProps={{q: 0}} />);
