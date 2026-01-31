import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { TEMA } from '../config';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form Verileri (Artık açıklama da var)
  const [newProduct, setNewProduct] = useState({ 
    name: '', 
    price: '', 
    category: 'Menü', // Varsayılan Menü olsun
    description: '' // 🔥 YENİ: Menü içeriği buraya yazılacak
  });

  // Verileri Çek
  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const querySnapshot = await getDocs(collection(db, "urunler"));
      const urunListesi = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      // Menüleri en üste, diğerlerini alta sıralayalım
      urunListesi.sort((a, b) => (a.category === 'Menü' ? -1 : 1));
      setProducts(urunListesi);
    } catch (error) {
      console.error("Hata:", error);
    } finally {
      setLoading(false);
    }
  }

  // ➕ Ürün/Menü Ekleme
  async function handleAddProduct(e) {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) return alert("İsim ve Fiyat şart!");

    try {
      await addDoc(collection(db, "urunler"), {
        name: newProduct.name,
        price: Number(newProduct.price),
        category: newProduct.category,
        description: newProduct.description, // İçerik kaydediliyor
        createdAt: new Date()
      });
      
      alert("✅ Kayıt Başarılı!");
      setNewProduct({ name: '', price: '', category: 'Menü', description: '' }); 
      fetchProducts(); 
    } catch (error) {
      console.error("Ekleme hatası:", error);
    }
  }

  // 🗑️ Silme
  async function handleDelete(id) {
    if(!window.confirm("Silmek istediğine emin misin?")) return;
    try {
      await deleteDoc(doc(db, "urunler", id));
      fetchProducts();
    } catch (error) {
      console.error("Silme hatası:", error);
    }
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: '#111827', fontSize: '28px', margin: 0 }}>🍔 Menü & Ürün Yönetimi</h1>
      </div>

      {/* --- EKLEME FORMU --- */}
      <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
        <h3 style={{ marginTop: 0, color: TEMA.primary }}>Yeni Menü veya Ürün Ekle</h3>
        <form onSubmit={handleAddProduct} style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          
          {/* İSİM */}
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold' }}>Ürün/Menü Adı</label>
            <input 
              type="text" 
              placeholder="Örn: Efsane Menü" 
              value={newProduct.name}
              onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
              style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }}
            />
          </div>

          {/* KATEGORİ */}
          <div style={{ width: '150px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold' }}>Kategori</label>
            <select 
              value={newProduct.category}
              onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
              style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', backgroundColor: '#fff' }}
            >
              <option value="Menü">🔥 MENÜ</option>
              <option value="Döner">Döner</option>
              <option value="İçecek">İçecek</option>
              <option value="Tatlı">Tatlı</option>
              <option value="Yan Ürün">Yan Ürün</option>
            </select>
          </div>

          {/* FİYAT */}
          <div style={{ width: '120px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold' }}>Fiyat (TL)</label>
            <input 
              type="number" 
              placeholder="0.00" 
              value={newProduct.price}
              onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
              style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }}
            />
          </div>

          {/* AÇIKLAMA (MENÜ İÇERİĞİ) */}
          <div style={{ width: '100%', marginTop: '10px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold' }}>Menü İçeriği / Açıklama</label>
            <input 
              type="text" 
              placeholder="Örn: 100gr Döner + Büyük Ayran + Patates Kızartması" 
              value={newProduct.description}
              onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
              style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }}
            />
          </div>

          <button type="submit" style={{ width:'100%', padding: '12px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', marginTop:'10px' }}>
            + LİSTEYE EKLE
          </button>
        </form>
      </div>

      {/* --- LİSTE --- */}
      <div style={{ backgroundColor: 'white', borderRadius: '15px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
            <tr>
              <th style={{ padding: '15px', textAlign: 'left', color: '#6b7280', fontSize: '12px' }}>ÜRÜN ADI</th>
              <th style={{ padding: '15px', textAlign: 'left', color: '#6b7280', fontSize: '12px' }}>İÇERİK / AÇIKLAMA</th>
              <th style={{ padding: '15px', textAlign: 'left', color: '#6b7280', fontSize: '12px' }}>KATEGORİ</th>
              <th style={{ padding: '15px', textAlign: 'right', color: '#6b7280', fontSize: '12px' }}>FİYAT</th>
              <th style={{ padding: '15px', textAlign: 'right', color: '#6b7280', fontSize: '12px' }}>İŞLEM</th>
            </tr>
          </thead>
          <tbody>
            {products.map((urun) => (
              <tr key={urun.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={{ padding: '15px', fontWeight: 'bold', color: '#111827' }}>{urun.name}</td>
                
                {/* İÇERİK KISMI */}
                <td style={{ padding: '15px', color: '#6b7280', fontSize: '13px' }}>
                  {urun.description || '-'}
                </td>

                <td style={{ padding: '15px' }}>
                  <span style={{ 
                    padding: '4px 10px', 
                    borderRadius: '15px', 
                    fontSize: '12px', 
                    fontWeight: 'bold',
                    backgroundColor: urun.category === 'Menü' ? '#fef3c7' : '#e5e7eb',
                    color: urun.category === 'Menü' ? '#d97706' : '#374151',
                    border: urun.category === 'Menü' ? '1px solid #fbbf24' : 'none'
                  }}>
                    {urun.category}
                  </span>
                </td>
                <td style={{ padding: '15px', textAlign: 'right', fontWeight: 'bold', color: '#10b981' }}>
                  {urun.price} ₺
                </td>
                <td style={{ padding: '15px', textAlign: 'right' }}>
                  <button 
                    onClick={() => handleDelete(urun.id)}
                    style={{ padding: '6px 12px', backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>
                    SİL
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}