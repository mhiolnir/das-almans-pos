import React from 'react';

export const MutfakFisi = React.forwardRef(({ siparis }, ref) => {
  if (!siparis) return null;

  return (
    <div ref={ref} className="printable-area">
      <div style={{ textAlign: 'center', borderBottom: '3px solid black', paddingBottom: '10px', marginBottom: '10px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '900', margin: 0 }}>
          {siparis.masa || 'PAKET'}
        </h1>
        <div style={{ fontSize: '18px', marginTop: '5px' }}>
          {new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
        </div>
        {siparis.platform && (
           <div style={{ fontSize: '24px', fontWeight: 'bold', marginTop: '5px', border: '2px solid black', display: 'inline-block', padding: '2px 10px' }}>
             {siparis.platform.toUpperCase()}
           </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {siparis.urunler.map((urun, index) => (
          <div key={index} style={{ borderBottom: '1px dashed #000', paddingBottom: '10px' }}>
            <div style={{ fontSize: '22px', fontWeight: '800', lineHeight: '1.2' }}>
              • {urun}
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px', fontStyle: 'italic' }}>
        *** MUTFAK FİŞİ ***
      </div>
    </div>
  );
});