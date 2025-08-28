import React, { useState, useEffect } from "react";

export default function App() {
  const MAX_ORDER = 10; // maksimum sipariş limiti
  const PRICES = { incir: 120, ceviz: 200 }; // fiyat listesi (TL/kg)

  // LocalStorage'dan stok al
  const [stock, setStock] = useState(() => {
    const saved = localStorage.getItem("stock");
    return saved ? JSON.parse(saved) : { incir: 100, ceviz: 50 };
  });

  // LocalStorage'dan müşteri listesi al
  const [customers, setCustomers] = useState(() => {
    const saved = localStorage.getItem("customers");
    return saved ? JSON.parse(saved) : [];
  });

  const [name, setName] = useState("");
  const [product, setProduct] = useState("incir");
  const [amount, setAmount] = useState("");

  const [adminPassword, setAdminPassword] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  // Sipariş onay modalı
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [orderTotal, setOrderTotal] = useState(0);

  // localStorage güncelle
  useEffect(() => {
    localStorage.setItem("stock", JSON.stringify(stock));
  }, [stock]);

  useEffect(() => {
    localStorage.setItem("customers", JSON.stringify(customers));
  }, [customers]);

  // Sipariş ekleme
  const handleOrder = () => {
    const kg = parseInt(amount);

    if (!name || !amount) {
      alert("Lütfen isim ve miktarı girin.");
      return;
    }

    if (kg <= 0) {
      alert("Lütfen geçerli bir miktar girin.");
      return;
    }

    if (kg > MAX_ORDER) {
      alert(`En fazla ${MAX_ORDER} kg alabilirsiniz!`);
      return;
    }

    if (stock[product] < kg) {
      alert("Yeterli stok yok!");
      return;
    }

    const total = kg * PRICES[product];

    // Stok düşür
    setStock((prev) => ({ ...prev, [product]: prev[product] - kg }));

    // Müşteri ekle
    setCustomers((prev) => [...prev, { name, product, amount: kg, total }]);

    // Sipariş toplamını kaydet (modalda göstermek için)
    setOrderTotal(total);

    // Formu sıfırla
    setName("");
    setAmount("");

    // Sipariş onay ekranını aç
    setShowConfirmation(true);
  };

  // Admin giriş
  const handleLogin = () => {
    if (adminPassword === "admin123") {
      setIsAdmin(true);
    } else {
      alert("Yanlış şifre!");
    }
  };

  // Verileri sıfırla
  const resetData = () => {
    if (window.confirm("Tüm veriler silinecek, emin misiniz?")) {
      setStock({ incir: 100, ceviz: 50 });
      setCustomers([]);
      localStorage.removeItem("stock");
      localStorage.removeItem("customers");
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto font-sans bg-gradient-to-br from-yellow-50 to-green-50 min-h-screen">
      <h1 className="text-3xl font-extrabold mb-6 text-center text-green-700">
        🌰 İncir & Ceviz Satış Uygulaması
      </h1>

      {/* Stok durumu */}
      <div className="mb-6 grid grid-cols-2 gap-4">
        <div className="p-4 bg-white rounded-2xl shadow text-center">
          <h2 className="text-xl font-bold">İncir</h2>
          <p className="text-lg">{stock.incir} kg</p>
          <p className="text-green-600 font-semibold">{PRICES.incir} TL/kg</p>
        </div>
        <div className="p-4 bg-white rounded-2xl shadow text-center">
          <h2 className="text-xl font-bold">Ceviz</h2>
          <p className="text-lg">{stock.ceviz} kg</p>
          <p className="text-green-600 font-semibold">{PRICES.ceviz} TL/kg</p>
        </div>
      </div>

      {/* Sipariş Formu */}
      <div className="border p-6 rounded-2xl shadow bg-white mb-6">
        <h2 className="text-xl font-semibold mb-4 text-green-700">🛒 Sipariş Ver</h2>
        <input
          type="text"
          placeholder="Adınız"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border p-3 rounded w-full mb-3"
        />
        <select
          value={product}
          onChange={(e) => setProduct(e.target.value)}
          className="border p-3 rounded w-full mb-3"
        >
          <option value="incir">İncir</option>
          <option value="ceviz">Ceviz</option>
        </select>
        <input
          type="number"
          placeholder={`Kaç kg? (max ${MAX_ORDER})`}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="border p-3 rounded w-full mb-3"
        />
        <button
          onClick={handleOrder}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg w-full shadow-md"
        >
          ✅ Siparişi Kaydet
        </button>
      </div>

      {/* Yönetici Girişi */}
      {!isAdmin && (
        <div className="border p-6 rounded-2xl shadow bg-white mb-6">
          <h2 className="text-xl font-semibold mb-3">🔑 Yönetici Girişi</h2>
          <input
            type="password"
            placeholder="Şifre"
            value={adminPassword}
            onChange={(e) => setAdminPassword(e.target.value)}
            className="border p-3 rounded w-full mb-3"
          />
          <button
            onClick={handleLogin}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg w-full shadow-md"
          >
            Giriş Yap
          </button>
        </div>
      )}

      {/* Yönetici Paneli */}
      {isAdmin && (
        <div className="border p-6 rounded-2xl shadow bg-white">
          <h2 className="text-xl font-semibold mb-3">📋 Müşteri Listesi</h2>
          {customers.length === 0 ? (
            <p className="text-gray-500">Henüz sipariş yok.</p>
          ) : (
            <ul className="space-y-2">
              {customers.map((c, i) => (
                <li
                  key={i}
                  className="p-3 bg-gray-50 rounded-lg shadow-sm flex justify-between"
                >
                  <span>
                    {c.name} - {c.product} ({c.amount} kg)
                  </span>
                  <span className="font-semibold text-green-700">
                    {c.total} TL
                  </span>
                </li>
              ))}
            </ul>
          )}

          <button
            onClick={resetData}
            className="mt-4 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg w-full shadow-md"
          >
            ❌ Verileri Sıfırla
          </button>
        </div>
      )}

      {/* Sipariş Onay Modalı */}
      {showConfirmation && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white p-8 rounded-2xl shadow-lg text-center max-w-sm">
            <h2 className="text-2xl font-bold mb-4 text-green-700">
              ✅ Siparişiniz Kaydedildi
            </h2>
            <p className="text-lg mb-2">Teşekkür ederiz!</p>
            <p className="text-xl font-semibold text-green-600">
              Ödenecek Tutar: {orderTotal} TL
            </p>
            <button
              onClick={() => setShowConfirmation(false)}
              className="mt-6 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg w-full shadow-md"
            >
              Tamam
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
