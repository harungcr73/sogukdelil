/* Oyunun kendi verisinden üretildi (data/story.json, cases.json, lang/*). Elle düzenleme. */
window.SD={
"case": {
"tr": {
"title": "Son Zil",
"open": "Bir apartman sakini gece merdiven boşluğunda ölü bulundu. Bina yöneticisi o saatte dışarıda olduğunu söyledi.",
"q": "Yöneticinin alibisini hangi kayıtlar birlikte çürütür?",
"cards": {
"B": "Giriş kamerası: Yönetici yüzü seçilir biçimde 22.06’da içeri giriyor. Alibisi 22.10–22.20 arasında dışarıda olduğunu söylüyor.",
"C": "Tanık: Yönetici her zamanki kahverengi montunu giyiyordu.",
"A": "Kamera saati: Ana girişin saati kapı panelinden 6 dakika geri."
},
"choices": [
"Yönetici olaydan sonra ilk kez binaya girdi.",
"Yönetici düzeltilmiş kayda göre 22.12’de binadaydı.",
"Mont rengi yöneticinin alibisini doğruluyor."
],
"result": "Kamera saatine 6 dakika eklenir. Giriş, dışarıda olduğunu söylediği zaman aralığına düşer. Bu kayıt sorgu için gerekçe sağlar."
},
"en": {
"title": "Last Ring",
"open": "A resident was found dead in the stairwell of an apartment block late at night. The building manager says he was out at the time.",
"q": "Which records together break the manager's alibi?",
"cards": {
"B": "Entrance camera: The manager, his face clearly visible, walks in at 22.06. His alibi says he was outside between 22.10 and 22.20.",
"C": "Witness: The manager was wearing his usual brown coat.",
"A": "Camera clock: The main entrance clock runs 6 minutes behind the door panel."
},
"choices": [
"The manager entered the building for the first time after the incident.",
"By the corrected footage, the manager was inside the building at 22.12.",
"The colour of the coat supports the manager's alibi."
],
"result": "Add 6 minutes to the camera clock and his entry falls inside the window when he claims he was outside. That footage is grounds for questioning."
},
"pair": [
"A",
"B"
],
"correct": 1
},
"spots": [
{
"x": 0.45,
"y": 0.47,
"tr": "Zil paneli. Bütün düğmeler tozlu, biri hariç. Ama o da yıllardır çalmıyor.",
"en": "The buzzer panel. Every button is dusty except one. But that one hasn't rung in years."
},
{
"x": 0.16,
"y": 0.2,
"tr": "Pencere pervazı. Yağmur suyu ve kurumuş yapraklar.",
"en": "Windowsill. Rainwater and dried leaves."
},
{
"x": 0.14,
"y": 0.78,
"tr": "Saksının dibinde bir sigara izmariti. Haftalar öncesinden.",
"en": "A cigarette butt at the bottom of a flowerpot. Weeks old."
},
{
"x": 0.68,
"y": 0.08,
"tr": "Lamba titriyor. Ampulün içinde ölü bir pervane.",
"en": "The lamp flickers. A dead moth inside the bulb."
},
{
"x": 0.78,
"y": 0.45,
"tr": "Merdiven trabzanı. Çok sayıda parmak izi, hepsi sakinlere ait.",
"en": "Stair banister. Plenty of fingerprints, all belonging to residents."
},
{
"x": 0.56,
"y": 0.8,
"tr": "Kapı eşiğinde çamurlu bir ayakkabı izi. Postacının.",
"en": "A muddy shoeprint on the doorstep. The postman's."
},
{
"x": 0.4,
"y": 0.92,
"tr": "Su birikintisinde lambanın yansıması. Başka bir şey yok.",
"en": "The lamp's reflection in a puddle. Nothing else."
}
],
"tx": {
"tr": {
"1": "Merdivenleri saydın mı, dedektif? Ben saydım. On dört basamak. Hoş geldin. Artık seni de dinliyorum.",
"3": "İyi akşamlar, sevgili dinleyiciler. Saat 23.17. Bu gece programımızda bir dinleyici eksik. Sinemaya bakın, dedektif. Perde çoktan kapandı.",
"5": "Sesler kopyalanabilir, dedektif. Kesilir, yapıştırılır, başka bir geceye taşınır. Yüzler öyle değil. Bunu unutma. İleride işine yarayacak.",
"7": "İkinci bölüm. Depoda yankı güzel olur, bilir misin? Ses duvardan duvara çarpar. Ama onun sesi hiçbir yere çarpmadı. Cebine bak.",
"11": "Bantlar unutmaz. İnsanlar unutur. Üçüncü dinleyicimin kutusu boş, çünkü asıl kayıt hâlâ bir rafta bekliyor. Benden önce bulabilir misin?",
"13": "Yangınların her şeyi temizlediğini sanarlar. Oysa duman bile kayda geçer. Sen de bir gün kayda geçeceksin, dedektif.",
"17": "Durmuş saatler en dürüst tanıklardır. Benimki hep aynı yeri gösterir. Tahmin et bakalım: kaçı?",
"30": "Burası Sıfır Kanal. Saat 03.33. Önce teşekkür etmek istiyorum, dedektif. Gerçeği sen çıkardın. Ben sadece listeyi tamamlayacağım."
},
"en": {
"1": "Did you count the stairs, detective? I did. Fourteen steps. Welcome. Now I'm listening to you, too.",
"3": "Good evening, dear listeners. It's 23.17. Tonight, one listener is missing from our programme. Check the cinema, detective. The curtain has already fallen.",
"5": "Voices can be copied, detective. Cut, pasted, carried into another night. Faces can't. Remember that. It'll come in handy later.",
"7": "Part two. Warehouses have a lovely echo, did you know? Sound bounces from wall to wall. But his voice never reached anything. Check your pocket.",
"11": "Tapes don't forget. People do. My third listener's box is empty, because the real recording is still waiting on a shelf. Can you find it before I do?",
"13": "They think fire cleans everything. But even smoke goes on the record. One day, you'll go on the record too, detective.",
"17": "Stopped clocks are the most honest witnesses. Mine always shows the same time. Go on, guess: which one?",
"30": "This is Channel Zero. The time is 03.33. First, I want to say thank you, detective. You brought out the truth. I'll just finish the list."
}
},
"intro": {
"tr": [
"Bu frekansı dinleyen herkese iyi geceler.",
"On üç yıl önce bu şehirde bir uyarı yayından kesildi. O gece kimse dinlemedi.",
"Şimdi herkes dinleyecek. Her gece, saat 23.17'de.",
"Ve sen, dedektif… sen en ön sırada oturacaksın."
],
"en": [
"Good night to everyone listening on this frequency.",
"Thirteen years ago, a warning was cut off the air in this city. That night, nobody listened.",
"Now everyone will listen. Every night, at 23.17.",
"And you, detective… you'll have a seat in the front row."
]
},
"whispers": {
"tr": [
"…seni görüyorum, dedektif…",
"Fenerin titriyor. Elin mi?",
"Arkana bakma. Henüz değil.",
"Bu odada daha önce bulundum.",
"Sesini kaydettim. Güzel bir ses.",
"23.17'ye az kaldı.",
"Yanlış yere bakıyorsun.",
"Frekansı değiştirme.",
"03.33'e az kaldı.",
"Kesiyorum…",
"Sen de duydun mu?",
"Listede bir isim daha var."
],
"en": [
"…I can see you, detective…",
"Your flashlight is shaking. Or is it your hand?",
"Don't look behind you. Not yet.",
"I've been in this room before.",
"I recorded your voice. Such a lovely voice.",
"Not long until 23.17.",
"You're looking in the wrong place.",
"Don't change the frequency.",
"Not long until 03.33.",
"Cutting it…",
"Did you hear that too?",
"There's one more name on the list."
]
},
"taunts": {
"tr": [
"Bir dahaki sefere daha hızlı ol, dedektif.",
"Deliller soğudu. Benim gibi.",
"Ben acele etmem. Sen etmelisin.",
"Kararsızlığını kaydettim. Çok güzel bir ses.",
"Saat hep 23.17. Ama senin zamanın bitti.",
"Yanlış ipi çeken dedektif, kendi düğümüne takılır."
],
"en": [
"Be quicker next time, detective.",
"The evidence has gone cold. Like me.",
"I'm never in a hurry. You should be.",
"I recorded your hesitation. Such a lovely sound.",
"It's always 23.17. But your time is up.",
"The detective who pulls the wrong thread gets caught in his own knot."
]
},
"teaser": {
"tr": "Masadaki telefon çalıyor. Hat sessiz; yalnızca radyo cızırtısı ve biri nefes alıyor. Sonra kapanıyor. Sabah ilk iş: bir kasada iki vasiyet.",
"en": "The phone on your desk rings. The line is silent; just radio static and someone breathing. Then it goes dead. First thing tomorrow: two wills in one safe."
},
"chapters": {
"tr": [
"İlk Zil",
"Damga",
"Kayıp Bantlar",
"İsimler",
"Son Yayın",
"Teşekkürler",
"Sıfır Kanal",
"Operatör",
"Susanlar",
"Son Vardiya"
],
"en": [
"First Ring",
"The Stamp",
"Lost Tapes",
"Names",
"Last Broadcast",
"Thank You",
"Channel Zero",
"The Operator",
"The Silent Ones",
"Last Shift"
]
},
"ranks": {
"tr": [
"Stajyer Dedektif",
"Dedektif",
"Kıdemli Dedektif",
"Başkomiser",
"Efsane Dedektif"
],
"en": [
"Rookie Detective",
"Detective",
"Senior Detective",
"Chief Inspector",
"Legendary Detective"
]
},
"langs": [
{
"code": "tr",
"name": "Türkçe",
"tag": "Her dosya bir ceset kadar soğuk. Her gece saat 23.17'ye biraz daha yakın.",
"game": "Soğuk Delil: Gece Frekansı"
},
{
"code": "en",
"name": "English",
"tag": "Every file is as cold as a corpse. Every night, a little closer to 23.17.",
"game": "Cold Evidence: Night Frequency"
},
{
"code": "de",
"name": "Deutsch",
"tag": "Jede Akte ist kalt wie eine Leiche. Jede Nacht ein Stück näher an 23.17.",
"game": "Kalte Spur: Nachtfrequenz"
},
{
"code": "zh",
"name": "中文",
"tag": "每一份案卷都冷得像尸体。每一个夜晚，都离 23.17 更近一点。",
"game": "冷证：深夜频率"
},
{
"code": "hi",
"name": "हिन्दी",
"tag": "हर फ़ाइल लाश जितनी ठंडी है। हर रात, 23.17 के थोड़ा और क़रीब।",
"game": "ठंडा सबूत: रात की फ़्रीक्वेंसी"
},
{
"code": "es",
"name": "Español",
"tag": "Cada expediente está tan frío como un cadáver. Cada noche, un poco más cerca de las 23.17.",
"game": "Prueba Fría: Frecuencia"
},
{
"code": "ar",
"name": "العربية",
"tag": "كل ملف بارد كجثة. وكل ليلة، أقرب قليلًا إلى 23.17.",
"game": "الدليل البارد: تردد الليل"
},
{
"code": "fr",
"name": "Français",
"tag": "Chaque dossier est froid comme un cadavre. Chaque nuit, un peu plus près de 23.17.",
"game": "Preuve Froide : Fréquence"
},
{
"code": "bn",
"name": "বাংলা",
"tag": "প্রতিটি ফাইল লাশের মতো ঠান্ডা। প্রতি রাতে 23.17-এর আরও একটু কাছে।",
"game": "ঠান্ডা প্রমাণ: গোয়েন্দা রহস্য"
},
{
"code": "pt",
"name": "Português",
"tag": "Cada arquivo é frio como um cadáver. Cada noite, um pouco mais perto das 23.17.",
"game": "Prova Fria: Frequência"
},
{
"code": "ru",
"name": "Русский",
"tag": "Каждое дело холодно, как труп. Каждую ночь — чуть ближе к 23.17.",
"game": "Холодная улика: Частота"
},
{
"code": "id",
"name": "Bahasa Indonesia",
"tag": "Setiap berkas sedingin mayat. Setiap malam, sedikit lebih dekat ke 23.17.",
"game": "Bukti Dingin: Frekuensi Malam"
}
]
};
