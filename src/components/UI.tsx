import type { Mode } from './Scene'

export function Menu({ mode, onAerial, onFps }: { mode: Mode; onAerial: () => void; onFps: () => void }) {
  if (mode !== 'menu') return null
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(rgba(13,17,23,.55), rgba(13,17,23,.85))', fontFamily: 'Georgia, serif',
    }}>
      <div style={{
        maxWidth: 520, width: '92%', padding: '34px 38px', borderRadius: 14,
        background: 'rgba(16,20,26,.92)', color: '#e8e4da', textAlign: 'center',
        boxShadow: '0 24px 80px rgba(0,0,0,.55)', border: '1px solid rgba(240,201,74,.25)',
      }}>
        <h1 style={{ margin: 0, color: '#f0c94a', letterSpacing: '.06em', fontSize: 30 }}>ZONE D'ESSAI 9</h1>
        <h2 style={{ margin: '6px 0 14px', fontWeight: 400, fontSize: 14, color: '#9fb2c4' }}>
          Carte 3D photoréaliste · hommage fan-made · création originale
        </h2>
        <p style={{ fontSize: 13.5, lineHeight: 1.55, margin: '0 0 18px' }}>
          Une petite ville-fantôme des années 1950 abandonnée sur un site d'essai nucléaire :
          deux pavillons meublés, un bus scolaire, une tour horloge, un bunker d'observation.
          Géométrie, textures procédurales et moteur écrits de zéro — aucun élément extrait d'un jeu.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 18 }}>
          <button onClick={onAerial} style={btn}>VUE AÉRIENNE</button>
          <button onClick={onFps} style={{ ...btn, background: '#f0c94a', color: '#1a1c20' }}>EXPLORER (1ʳᵉ PERSONNE)</button>
        </div>
        <div style={{ fontSize: 12, color: '#9fb2c4', lineHeight: 1.7 }}>
          <b>ZQSD / WASD / flèches</b> se déplacer · <b>souris</b> regarder · <b>Maj</b> courir · <b>Espace</b> sauter<br />
          <b>molette / +/-</b> vitesse · <b>Échap</b> menu · clavier + souris requis
        </div>
      </div>
    </div>
  )
}

const btn: React.CSSProperties = {
  padding: '10px 18px', borderRadius: 8, border: '1px solid rgba(240,201,74,.5)',
  background: 'rgba(240,201,74,.12)', color: '#f0c94a', fontWeight: 700,
  fontSize: 12.5, cursor: 'pointer', letterSpacing: '.04em',
}

export function Hud({ mode, fps }: { mode: Mode; fps: number }) {
  if (mode !== 'fps') return null
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10, pointerEvents: 'none' }}>
      <div style={{
        position: 'absolute', left: '50%', top: '50%', width: 5, height: 5, margin: '-2.5px 0 0 -2.5px',
        borderRadius: '50%', background: 'rgba(240,235,220,.85)', boxShadow: '0 0 3px rgba(0,0,0,.8)',
      }} />
      <div style={{ position: 'absolute', left: 14, top: 12, color: 'rgba(240,201,74,.9)', fontWeight: 700, fontSize: 13, textShadow: '0 1px 3px rgba(0,0,0,.7)' }}>
        ZONE D'ESSAI 9
      </div>
      <div style={{ position: 'absolute', right: 14, top: 12, color: '#9fb2c4', fontSize: 12, textShadow: '0 1px 3px rgba(0,0,0,.7)' }}>
        {fps} fps
      </div>
      <div style={{
        position: 'absolute', left: '50%', bottom: 18, transform: 'translateX(-50%)',
        background: 'rgba(10,13,17,.72)', color: '#d8d2c2', padding: '6px 14px', borderRadius: 6,
        fontSize: 12, whiteSpace: 'nowrap',
      }}>
        ZQSD · Maj = courir · Espace = sauter · molette = vitesse · Échap = menu
      </div>
    </div>
  )
}
