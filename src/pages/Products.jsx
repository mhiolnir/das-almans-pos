import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { db, storage } from '../firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { TEMA } from '../config';
import { useAuth } from '../contexts/AuthContext';
import { FaBox, FaEdit, FaTrash, FaPlus, FaSave, FaImage, FaCloudUploadAlt } from 'react-icons/fa';

export default function Products() {
  const { isGenelMerkez } = useAuth();
  
  const [urunler, setUrunler] = useState([]);
  const [formAcik, setFormAcik] = useState(false);
  const [duzenlenecekId, setDuzenlenecekId] = useState(null);
  const [yukleniyor, setYukleniyor] = useState(false);

  // STOK KALDIRILDI
  const [formData, setFormData] = useState({ ad: '', fiyat: '', kategori: 'Dürüm', gorsel: '' });
  const [resimDosyasi, setResimDosyasi] = useState(null);

  const kategoriler = ["Dürüm", "Gobit", "Box", "İçecek", "Tatlı", "Ekstra"];

  useEffect(() => {
    const q = query(collection(db, "urunler"), orderBy("ad", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
        setUrunler(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  const resimYukle = async () => {
      if (!resimDosyasi) return formData.gorsel;
      const dosyaAdi = `urunler/${Date.now()}_${resimDosyasi.name}`;
      const storageRef = ref(storage, dosyaAdi);
      try {
          const snapshot = await uploadBytes(storageRef, resimDosyasi);
          return await getDownloadURL(snapshot.ref);
      } catch (error) {
          console.error(error);
          return "";
      }
  };

  const kaydet = async (e) => {
      e.preventDefault();
      if (!formData.ad || !formData.fiyat) return alert("Ad ve Fiyat zorunludur!");
      
      setYukleniyor(true);
      try {
          const resimUrl = await resimYukle();
          const kayitVerisi = {
              ad: formData.ad,
              fiyat: Number(formData.fiyat),
              kategori: formData.kategori,
              gorsel: resimUrl
          };

          if (duzenlenecekId) {
              await updateDoc(doc(db, "urunler", duzenlenecekId), kayitVerisi);
          } else {
              await addDoc(collection(db, "urunler"), kayitVerisi);
          }
          alert("İşlem Başarılı! ✅");
          formuSifirla();
      } catch (error) {
          console.error(error);
          alert("Hata oluştu.");
      } finally {
          setYukleniyor(false);
      }
  };

  const sil = async (id) => {
      if(window.confirm("Silmek istediğine emin misin?")) {
          await deleteDoc(doc(db, "urunler", id));
      }
  };

  const duzenle = (urun) => {
      setDuzenlenecekId(urun.id);
      setFormData({ 
          ad: urun.ad, 
          fiyat: urun.fiyat, 
          kategori: urun.kategori, 
          gorsel: urun.gorsel || '' 
      });
      setResimDosyasi(null);
      setFormAcik(true);
  };

  const formuSifirla = () => {
      setFormAcik(false);
      setDuzenlenecekId(null);
      setFormData({ ad: '', fiyat: '', kategori: 'Dürüm', gorsel: '' });
      setResimDosyasi(null);
  };

  // Önizleme URL
  const onizlemeUrl = resimDosyasi ? URL.createObjectURL(resimDosyasi) : formData.gorsel;

  if (!isGenelMerkez) return <Layout><div style={{padding:'50px', textAlign:'center'}}>Yetkisiz Giriş</div></Layout>;

  return (
    <Layout>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'30px' }}>
          <div><h2 style={{ fontSize: '28px', fontWeight: 'bold', margin: 0 }}>Ürün Yönetimi</h2></div>
          <button onClick={() => setFormAcik(true)} style={{ backgroundColor: TEMA.primary, color:'white', border:'none', padding:'12px 25px', borderRadius:'10px', fontWeight:'bold', cursor:'pointer' }}>
              <FaPlus /> YENİ ÜRÜN EKLE
          </button>
      </div>

      {formAcik && (
          <div style={{ position:'fixed', top:0, left:0, width:'100%', height:'100%', backgroundColor:'rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:999 }}>
              <form onSubmit={kaydet} style={{ backgroundColor:'white', padding:'30px', borderRadius:'15px', width:'400px', boxShadow: TEMA.shadow }}>
                  <h3 style={{marginTop:0, marginBottom:'20px'}}>{duzenlenecekId ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}</h3>
                  
                  <div style={{marginBottom:'20px', textAlign:'center'}}>
                      <div style={{width:'100%', height:'150px', backgroundColor: TEMA.bgMain, borderRadius:'10px', marginBottom:'10px', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', border:`2px dashed ${TEMA.bgHover}`, position:'relative'}}>
                          {onizlemeUrl ? (
                              <img src={onizlemeUrl} alt="Önizleme" style={{width:'100%', height:'100%', objectFit:'cover'}} />
                          ) : (
                              <div style={{color:TEMA.textSoft, display:'flex', flexDirection:'column', alignItems:'center'}}><FaCloudUploadAlt size={40} /><span style={{fontSize:'12px'}}>Resim Seçin</span></div>
                          )}
                          <input type="file" accept="image/*" onChange={(e) => setResimDosyasi(e.target.files[0])} style={{position:'absolute', top:0, left:0, width:'100%', height:'100%', opacity:0, cursor:'pointer'}} />
                      </div>
                  </div>

                  <div style={{marginBottom:'10px'}}>
                      <label style={{display:'block', fontWeight:'bold'}}>Ürün Adı</label>
                      <input type="text" value={formData.ad} onChange={e => setFormData({...formData, ad: e.target.value})} style={{width:'100%', padding:'8px', border:'1px solid #ddd'}} />
                  </div>

                  <div style={{marginBottom:'10px'}}>
                      <label style={{display:'block', fontWeight:'bold'}}>Fiyat (TL)</label>
                      <input type="number" value={formData.fiyat} onChange={e => setFormData({...formData, fiyat: e.target.value})} style={{width:'100%', padding:'8px', border:'1px solid #ddd'}} />
                  </div>

                  <div style={{marginBottom:'20px'}}>
                      <label style={{display:'block', fontWeight:'bold'}}>Kategori</label>
                      <select value={formData.kategori} onChange={e => setFormData({...formData, kategori: e.target.value})} style={{width:'100%', padding:'8px', border:'1px solid #ddd'}}>
                          {kategoriler.map(k => <option key={k} value={k}>{k}</option>)}
                      </select>
                  </div>

                  <div style={{display:'flex', gap:'10px'}}>
                      <button type="submit" disabled={yukleniyor} style={{flex:1, padding:'10px', backgroundColor: TEMA.success, color:'white', border:'none', borderRadius:'5px', cursor:'pointer'}}>{yukleniyor ? '...' : 'KAYDET'}</button>
                      <button type="button" onClick={formuSifirla} style={{flex:1, padding:'10px', backgroundColor: TEMA.danger, color:'white', border:'none', borderRadius:'5px', cursor:'pointer'}}>İPTAL</button>
                  </div>
              </form>
          </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(250px, 1fr))', gap:'20px' }}>
          {urunler.map(urun => (
              <div key={urun.id} style={{ backgroundColor:'white', padding:'20px', borderRadius: TEMA.radius, border:`1px solid ${TEMA.bgHover}`, position:'relative' }}>
                  <div style={{ position:'absolute', top:'10px', right:'10px', display:'flex', gap:'5px', zIndex:10 }}>
                      <button onClick={() => duzenle(urun)} style={{ padding:'5px', backgroundColor: TEMA.primary, color:'white', borderRadius:'5px', border:'none', cursor:'pointer' }}><FaEdit /></button>
                      <button onClick={() => sil(urun.id)} style={{ padding:'5px', backgroundColor: TEMA.danger, color:'white', borderRadius:'5px', border:'none', cursor:'pointer' }}><FaTrash /></button>
                  </div>
                  
                  <div style={{height:'100px', display:'flex', alignItems:'center', justifyContent:'center', backgroundColor: TEMA.bgMain, borderRadius:'10px', marginBottom:'15px', overflow:'hidden'}}>
                     {urun.gorsel ? <img src={urun.gorsel} alt={urun.ad} style={{width:'100%', height:'100%', objectFit:'cover'}} /> : <FaBox size={30} color={TEMA.textSoft}/>}
                  </div>

                  <h3 style={{ margin:0, fontSize:'18px' }}>{urun.ad}</h3>
                  <div style={{ fontSize:'18px', fontWeight:'bold', color: TEMA.success }}>{urun.fiyat} ₺</div>
              </div>
          ))}
      </div>
    </Layout>
  );
}