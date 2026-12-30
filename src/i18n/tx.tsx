import { createElement, Fragment, type ReactNode } from 'react';
import { address, getLang, texts } from './index';

/** Like t(), for sentences that contain bold text or other elements */
export function tx(text: string, ...nodes: ReactNode[]): ReactNode {
  const parts = address(texts[getLang()][text] ?? text).split(/\{(\d)\}/);
  return createElement(Fragment, null, ...parts.map((p, i) => (i % 2 ? nodes[Number(p)] : p)));
}
