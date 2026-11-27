# LingoFlow — Offline-First İngilizce Öğrenme PWA Uygulaması

Mobil-öncelikli (Mobile-First), çevrimdışı çalışan (Offline-First) Progressive Web App (PWA) mimarisinde geliştirilmiş kapsamlı İngilizce öğrenme stüdyosu.

## Özellikler (4 Ana Modül)

1. **Kelime & Bağlam (Keşfet ve Ara):**
   - 500+ en sık kullanılan İngilizce fiil ve kelimeyi içeren yerel çekirdek sözlük + yazarken otomatik tamamlama.
   - "Saatin Kelimesi" ve "Rastgele Kelime" keşif butonları.
   - IPA fonetik okunuşu, kelime türü, en yaygından aza Türkçe karşılıklar, normal (1.0x) ve yavaş (0.7x) US/UK sesli dinleme.
   - Kategorize bağlam cümleleri (*Günlük Konuşma*, *İş/Teknik İngilizce*, *Deyimsel Kullanım*), cümle seslendirme ve gizlenip açılabilen Türkçe çeviriler.
   - Çevrimiçi olduğunda Free Dictionary API ile eş anlamlılar, ek fonetik ve yeni kelime zenginleştirmesi (IndexedDB önbellekli).

2. **Zaman Kipleri & Dil Yapıları (Grammar & Tense Lab):**
   - 1. sekmeden tek tuşla kelime aktarımı veya anlık fiil arama.
   - Düzenli ve düzensiz fiil kurallarına uyumlu V1 / V2 / V3 / V-ing gösterimi ve etkileşimli özne (`I, You, He, She, We, They`) ile yapı (`Olumlu, Olumsuz, Soru`) seçimi.
   - 7 temel yapı: *Simple Present*, *Present Continuous*, *Simple Past (V2 vurgulu)*, *Past Continuous*, *Present Perfect*, *Future (Will & Going to)* ve *Modals (Can, Must, Should)*.

3. **Paralel Okuma (Cümle Cümle Okuma Stüdyosu):**
   - Seviyeye göre hazır metinler (*A2, B1, B2, Teknik / Havacılık*) + kullanıcıya özel İngilizce metin yapıştırma ve otomatik cümlelere bölme.
   - Cümle cümle odaklanan kart arayüzü, dokunmatik kaydırma (swipe), gizlenip dokunarak açılabilen Türkçe paralel anlam.
   - Cümle içindeki herhangi bir kelimeye dokununca açılan anlık sözlük penceresi ve "Kelime Kartlarıma Ekle" aksiyonu.

4. **Konuşma & Telaffuz Koçu (Pronunciation Lab):**
   - Favori kelimelerden, günlük kalıplardan, iş/teknoloji ve havacılık cümlelerinden oluşan pratik destesi + özel cümle ekleme.
   - Web Speech API (`SpeechRecognition`) ile canlı ses-metin analizi, kelime bazlı yeşil/kırmızı eşleşme vurgusu ve %0–%100 telaffuz doğruluk skoru.
   - *Dinle → Konuş & Karşılaştır* akışı ve kendi sesini geri dinleme desteği.

## Kurulum ve Çalıştırma

Node.js (v18+) kurulu olduğundan emin olun:

```bash
npm install
npm run dev
```

Üretim (Production PWA) derlemesi:

```bash
npm run build
npm run preview
```
