TELEFON + SATRANÇ + GEMİ OYUNU
================================

Başlatma:
1. ZIP dosyasını bir klasöre çıkarın.
2. Klasörün içinde terminal/komut istemi açın.
3. Python kuruluysa şu komutu çalıştırın:
   python -m http.server 8000
   (Windows'ta gerekirse: py -m http.server 8000)
4. Tarayıcıda http://localhost:8000 adresini açın.

Alternatif:
VS Code kullanıyorsanız Live Server eklentisiyle index.html dosyasını açabilirsiniz.

Notlar:
- Ana giriş dosyası index.html'dir.
- Satranç ve gemi oyunları ayrı HTML bağlamlarında (iframe) çalışır. Bu,
  stillerinin ve JavaScript değişkenlerinin telefon oyunu ile çakışmasını önler.
- Satranç ve gemi oyunlarının stilleri css/, kodları js/ klasöründedir.
- Satranç ekranından ve gemi oyunundan telefonun uygulama geri düğmesiyle çıkılır.
- Telefon oyunundaki mevcut uzak görsel/font kaynakları orijinal dosyada olduğu
  gibi bırakılmıştır; bunların yüklenmesi internet bağlantısı gerektirebilir.
- Tailwind CDN ve Google Fonts da satranç oyununun orijinal bağımlılıklarıdır.
