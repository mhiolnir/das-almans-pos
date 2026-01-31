import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp, onSnapshot, query, orderBy } from 'firebase/firestore';
import { useReactToPrint } from 'react-to-print';
import { TEMA } from '../config'; 
import { useAuth } from '../contexts/AuthContext';
import { MutfakFisi } from '../components/MutfakFisi';
import { FaArrowLeft, FaTrash, FaBoxOpen, FaHamburger, FaDrumstickBite, FaUtensils, FaGlassMartiniAlt, FaShoppingBag, FaCreditCard, FaMoneyBillWave, FaTicketAlt, FaMinusCircle, FaTimes, FaMotorcycle } from 'react-icons/fa';
import { GiBread } from "react-icons/gi"; 

export default function POS() {
  const navigate = useNavigate();
  const { userSube, currentUser } = useAuth();
  const componentRef = useRef();

  const [urunler, setUrunler] = useState([]); 
  const [sepet, setSepet] = useState([]);
  const [toplam, setToplam] = useState(0);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [seciliKategori, setSeciliKategori] = useState("Hepsi");
  const [seciliPlatform, setSeciliPlatform] = useState("Masa");
  const [odemeModalAcik, setOdemeModalAcik] = useState(false);
  const [giderModalAcik, setGiderModalAcik] = useState(false);
  const [giderForm, setGiderForm] = useState({ kategori: 'Mutfak', tutar: '', aciklama: '' });

  useEffect(() => {
    const q = query(collection(db, "urunler"), orderBy("ad", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUrunler(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  const kategoriler = [ { id: "Hepsi", ad: "TÜMÜ" }, { id: "Dürüm", ad: "DÜRÜMLER" }, { id: "Gobit", ad: "GOBİTLER" }, { id: "Box", ad: "KUTULAR" }, { id: "İçecek", ad: "İÇECEK" }, { id: "Tatlı", ad: "TATLILAR" } ];
  const platformlar = [ { id: "Masa", ad: "RESTORAN", icon: <FaUtensils /> }, { id: "Paket", ad: "PAKET SERVIS", icon: <FaMotorcycle /> } ];
  const giderKategorileri = ["Mutfak/Gıda", "Temizlik", "Personel Avans", "Fatura", "Tamirat", "Diğer"];

  const sepeteEkle = (urun) => { 
      setSepet([...sepet, { ...urun, tempId: Date.now() }]); 
      setToplam(toplam + Number(urun.fiyat)); 
  };

  const sepettenCikar = (tempId, fiyat) => { setSepet(sepet.filter(i => i.tempId !== tempId)); setToplam(toplam - Number(fiyat)); };
  const handlePrint = useReactToPrint({ content: () => componentRef.current });

  const odemeModaliniAc = () => {
      if (sepet.length === 0) return alert("Sepet boş!");
      setOdemeModalAcik(true);
  };

  const satisiBitir = async (odemeTuru) => {
    setYukleniyor(true);
    try {
      await addDoc(collection(db, "siparisler"), { 
        sube: userSube,
        tutar: toplam, 
        urunler: sepet.map(i => i.ad), 
        durum: "hazirlaniyor", 
        platform: seciliPlatform, 
        masa: seciliPlatform === "Masa" ? "Masa 1" : "Paket", 
        odemeTuru: odemeTuru, 
        tarih: serverTimestamp() 
      });
      
      handlePrint(); 
      setSepet([]); 
      setToplam(0); 
      setSeciliPlatform("Masa");
      setOdemeModalAcik(false); 
      alert("Sipariş alındı!");

    } catch (e) { 
        console.error(e); 
        alert("Hata oluştu!");
    } finally { 
        setYukleniyor(false); 
    }
  };

  const giderKaydet = async () => {
      if (!giderForm.tutar || !giderForm.aciklama) return alert("Eksik bilgi!");
      try {
          await addDoc(collection(db, "giderler"), {
              sube: userSube,
              kategori: giderForm.kategori,
              tutar: Number(giderForm.tutar),
              aciklama: giderForm.aciklama,
              personel: currentUser?.email,
              tarih: serverTimestamp()
          });
          alert("Gider kaydedildi."); setGiderModalAcik(false); setGiderForm({ kategori: 'Mutfak', tutar: '', aciklama: '' });
      } catch (error) { console.error(error); alert("Hata!"); }
  };

  const filtrelenmisUrunler = seciliKategori === "Hepsi" ? urunler : urunler.filter(u => u.kategori === seciliKategori);
  const getIcon = (kategori) => {
      switch(kategori) {
          case 'Dürüm': return <FaHamburger />;
          case 'Gobit': return <GiBread />;
          case 'Box': return <FaBoxOpen />;
          case 'İçecek': return <FaGlassMartiniAlt />;
          default: return <FaUtensils />;
      }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: TEMA.bgMain, color: TEMA.textMain, position:'relative' }}>
      
      <div style={{ flex: 3.5, padding: '20px', display:'flex', flexDirection:'column', borderRight:`1px solid ${TEMA.bgHover}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent:'space-between', marginBottom: '20px' }}>
             <div style={{display:'flex', alignItems:'center', gap:'15px'}}>
                <button onClick={() => navigate('/dashboard')} style={{ background:'white', border:`1px solid ${TEMA.bgHover}`, padding:'10px', borderRadius:'10px', cursor:'pointer' }}><FaArrowLeft /></button>
                <h2 style={{ color: TEMA.primary, margin:0, fontWeight:'900' }}>KASA ({userSube})</h2>
             </div>
             <button onClick={() => setGiderModalAcik(true)} style={{ backgroundColor: TEMA.danger, color:'white', border:'none', padding:'10px 20px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold', display:'flex', alignItems:'center', gap:'8px' }}><FaMinusCircle /> GİDER GİR</button>
        </div>
        
        <div style={{ display:'flex', gap:'10px', marginBottom:'20px', overflowX:'auto', paddingBottom:'5px' }}>
            {kategoriler.map((kat) => (
                <button key={kat.id} onClick={() => setSeciliKategori(kat.id)} style={{ padding: '12px 25px', borderRadius: '12px', border: 'none', cursor:'pointer', fontWeight: 'bold', backgroundColor: seciliKategori === kat.id ? TEMA.primary : TEMA.btnInactive, color: seciliKategori === kat.id ? 'white' : TEMA.btnInactiveText }}>{kat.ad}</button>
            ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '15px', overflowY:'auto' }}>
            {filtrelenmisUrunler.map((urun) => (
                <div key={urun.id} onClick={() => sepeteEkle(urun)} style={{ backgroundColor: 'white', padding:'20px', borderRadius: TEMA.radius, cursor: 'pointer', textAlign:'center', border: `1px solid ${TEMA.bgHover}`, boxShadow: TEMA.shadow, transition:'0.2s', position:'relative' }}>
                    {urun.gorsel ? (
                        <img src={urun.gorsel} alt={urun.ad} style={{width:'100%', height:'80px', objectFit:'cover', borderRadius:'8px', marginBottom:'10px'}} />
                    ) : (
                        <div style={{ fontSize:'30px', color: TEMA.primary, marginBottom:'10px' }}>{getIcon(urun.kategori)}</div>
                    )}
                    <div style={{ fontWeight:'bold', marginBottom:'5px', fontSize:'14px' }}>{urun.ad}</div>
                    <div style={{ color: TEMA.success, fontWeight:'bold' }}>{urun.fiyat} ₺</div>
                </div>
            ))}
        </div>
      </div>

      <div style={{ flex: 1.5, backgroundColor: 'white', padding: '25px', display: 'flex', flexDirection: 'column', boxShadow: '-5px 0 20px rgba(0,0,0,0.05)' }}>
        <h2 style={{ fontSize:'20px', fontWeight:'bold', display:'flex', alignItems:'center', gap:'10px', marginBottom:'20px' }}><FaCreditCard color={TEMA.primary} /> SEPET</h2>
        <div style={{ flex: 1, overflowY: 'auto', marginBottom:'20px' }}>
            {sepet.map((item) => ( <div key={item.tempId} style={{ display:'flex', justifyContent:'space-between', padding:'15px', marginBottom:'10px', backgroundColor: TEMA.bgMain, borderRadius:'10px' }}><span>{item.ad}</span><div style={{ display:'flex', gap:'10px' }}><b>{item.fiyat} ₺</b><FaTrash color={TEMA.danger} onClick={() => sepettenCikar(item.tempId, item.fiyat)} cursor="pointer"/></div></div> ))}
        </div>
        <div style={{ marginBottom:'20px' }}>
            <p style={{ fontSize:'12px', fontWeight:'bold', marginBottom:'10px', color: TEMA.textSoft }}>SİPARİŞ TÜRÜ</p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px' }}>
                {platformlar.map((p) => ( <button key={p.id} onClick={() => setSeciliPlatform(p.id)} style={{ padding:'12px', borderRadius:'8px', border:'none', cursor:'pointer', fontWeight:'bold', display:'flex', alignItems:'center', justifyContent:'center', gap:'5px', backgroundColor: seciliPlatform === p.id ? TEMA.primary : TEMA.btnInactive, color: seciliPlatform === p.id ? 'white' : TEMA.btnInactiveText }}>{p.icon} <span style={{fontSize:'12px'}}>{p.ad}</span></button> ))}
            </div>
        </div>
        <div style={{ backgroundColor: TEMA.bgMain, padding:'20px', borderRadius:'15px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'24px', fontWeight:'bold', marginBottom:'15px' }}><span>TOPLAM</span><span style={{color: TEMA.primary}}>{toplam} ₺</span></div>
            <button onClick={odemeModaliniAc} disabled={yukleniyor} style={{ width:'100%', padding:'18px', backgroundColor: TEMA.success, color:'white', border:'none', borderRadius:'12px', fontSize:'18px', fontWeight:'bold', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'10px' }}>{yukleniyor ? '...' : <><FaMoneyBillWave /> TAHSİL ET</>}</button>
        </div>
      </div>

      {odemeModalAcik && (
        <div style={{ position:'fixed', top:0, left:0, width:'100%', height:'100%', backgroundColor:'rgba(0,0,0,0.6)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:999 }}>
            <div style={{ backgroundColor:'white', padding:'30px', borderRadius:'20px', width:'500px', textAlign:'center', boxShadow:'0 10px 40px rgba(0,0,0,0.3)' }}>
                <h2 style={{marginBottom:'20px'}}>Ödeme Yöntemi Seçin</h2>
                <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px', marginBottom:'20px'}}>
                    <button onClick={() => satisiBitir("nakit")} style={{padding:'30px', fontSize:'18px', fontWeight:'bold', borderRadius:'15px', border:'2px solid #ddd', cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:'10px', backgroundColor:'#ecfccb', color:'#3f6212'}}><FaMoneyBillWave size={30}/> NAKİT</button>
                    <button onClick={() => satisiBitir("kredi_karti")} style={{padding:'30px', fontSize:'18px', fontWeight:'bold', borderRadius:'15px', border:'2px solid #ddd', cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:'10px', backgroundColor:'#dbeafe', color:'#1e40af'}}><FaCreditCard size={30}/> KREDİ KARTI</button>
                    <button onClick={() => satisiBitir("yemek_karti")} style={{padding:'30px', fontSize:'18px', fontWeight:'bold', borderRadius:'15px', border:'2px solid #ddd', cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:'10px', backgroundColor:'#fce7f3', color:'#9d174d'}}><FaTicketAlt size={30}/> YEMEK KARTI</button>
                    <button onClick={() => satisiBitir("online")} style={{padding:'30px', fontSize:'18px', fontWeight:'bold', borderRadius:'15px', border:'2px solid #ddd', cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:'10px', backgroundColor:'#ffedd5', color:'#9a3412'}}><FaShoppingBag size={30}/> ONLINE</button>
                </div>
                <button onClick={() => setOdemeModalAcik(false)} style={{padding:'10px 30px', border:'none', backgroundColor:'#f1f5f9', cursor:'pointer', borderRadius:'8px', fontWeight:'bold'}}>İptal</button>
            </div>
        </div>
      )}

      {giderModalAcik && (
        <div style={{ position:'fixed', top:0, left:0, width:'100%', height:'100%', backgroundColor:'rgba(0,0,0,0.6)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:999 }}>
            <div style={{ backgroundColor:'white', padding:'30px', borderRadius:'20px', width:'400px', boxShadow:'0 10px 40px rgba(0,0,0,0.3)' }}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px'}}>
                    <h2 style={{margin:0, color:TEMA.danger}}>Gider / Masraf Ekle</h2>
                    <FaTimes style={{cursor:'pointer'}} onClick={() => setGiderModalAcik(false)} />
                </div>
                <div style={{display:'flex', flexDirection:'column', gap:'15px'}}>
                    <div><label style={{display:'block', marginBottom:'5px', fontWeight:'bold'}}>Gider Türü</label><select value={giderForm.kategori} onChange={(e) => setGiderForm({...giderForm, kategori: e.target.value})} style={{width:'100%', padding:'10px', borderRadius:'8px', border:`1px solid ${TEMA.bgHover}`}}>{giderKategorileri.map(k => <option key={k} value={k}>{k}</option>)}</select></div>
                    <div><label style={{display:'block', marginBottom:'5px', fontWeight:'bold'}}>Tutar (TL)</label><input type="number" placeholder="Örn: 250" value={giderForm.tutar} onChange={(e) => setGiderForm({...giderForm, tutar: e.target.value})} style={{width:'100%', padding:'10px', borderRadius:'8px', border:`1px solid ${TEMA.bgHover}`, fontSize:'18px'}} /></div>
                    <div><label style={{display:'block', marginBottom:'5px', fontWeight:'bold'}}>Açıklama</label><input type="text" placeholder="Örn: Domates alındı" value={giderForm.aciklama} onChange={(e) => setGiderForm({...giderForm, aciklama: e.target.value})} style={{width:'100%', padding:'10px', borderRadius:'8px', border:`1px solid ${TEMA.bgHover}`}} /></div>
                    <button onClick={giderKaydet} style={{marginTop:'10px', padding:'15px', backgroundColor: TEMA.danger, color:'white', border:'none', borderRadius:'10px', fontWeight:'bold', cursor:'pointer'}}>KAYDET</button>
                </div>
            </div>
        </div>
      )}

      <div style={{ display: 'none' }}><MutfakFisi ref={componentRef} siparis={{ masa: "MASA", platform: seciliPlatform, urunler: sepet.map(s => s.ad) }} /></div>
    </div>
  );
}