/** Shown while the city is being drawn. Plain CSS, so it keeps moving while the browser works. */
export function Loading() {
  return (
    <div className="loading" role="status">
      <div className="sun" /><div className="hills" />
      <div className="roadline"><svg className="minibus" viewBox="0 0 44 25" shapeRendering="crispEdges" aria-hidden><rect x="8" width="20" height="3" fill="#7a4a2f" /><rect x="13" width="7" height="3" fill="#2f8f83" /><rect y="3" width="43" height="17" fill="#d9443f" /><rect y="3" width="43" height="2" fill="#fff4dc" /><rect y="13" width="43" height="3" fill="#ffc629" /><path d="M3 6h5v5H3zM10 6h5v5h-5zM17 6h5v5h-5zM24 6h5v5h-5zM38 6h5v6h-5z" fill="#a8d8e4" /><rect x="32" y="6" width="4" height="13" fill="#5f2b2b" /><path d="M6 18h6v6H6zM31 18h6v6h-6z" fill="#2b1b3a" /><path d="M8 20h2v2H8zM33 20h2v2h-2z" fill="#d9dbe4" /></svg></div>
      <div className="loadtext"><strong>Bolo Nagar</strong><p><b lang="hi">बस आ रही है...</b> Bas aa rahi hai <span>The bus is coming</span></p></div>
    </div>
  );
}
