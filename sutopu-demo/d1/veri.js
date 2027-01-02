// 1. Division erkekler, İstanbul, 11-16 Ocak 2027. Kaynak: World Aquatics Additional Rules, 26.11.2026, Ek 2.
const T={
 // Takım mihmandarı eklenebilir, zorunlu değildir; boşsa hiçbir yerde görünmez
 mihmandar:true,
 // Bu anahtar gizli değildir, yalnızca projeyi gösterir; yetkiyi sunucu/kurallar.rules verir.
 // giris: yönetim hesabı açan hizmetin adresi (sunucu/giris)
 // v: ayrı deneme veritabanı; canlıda yoktur, sunucu/demo-site.sh yazar
 db:{v:'deneme',giris:'https://sutopu-giris-deneme-2q5woauxua-ew.a.run.app/',p:'waterpolo-worldcup-2027-div1',k:'AIzaSyDKX-BNALNHOPOHPX9Jq4LX6VMtHF1HnNY'},
 // Tek havuz: maç ve antrenman aynı yerde
 pools:[{ad:'Cemal Kamacı',adr:'Cemal Kamacı Spor Kompleksi, İstanbul'}],
 sil:'2027-02-16T00:00:00Z', // kayıtların silineceği gün: turnuvadan (17 Ocak dönüşler) 30 gün sonra. Aynı tarih sunucu/kurallar.rules içinde
 id:'d1',key:'sutopu-d1-ayri',yer:'İstanbul',
 on:0, // turnuvadan önce gösterilen ilk gün: 10 Ocak (1 = ilk maç günü)
 days:[null,'2027-01-11','2027-01-12','2027-01-13','2027-01-14','2027-01-15','2027-01-16'],
 teams:{ITA:1,SRB:1,GRE:1,USA:1,HUN:1,CRO:1,MNE:1,ESP:1}, // adlar ortak/dil.js içinde
 groups:{A:['ITA','SRB','GRE','USA'],B:['HUN','CRO','MNE','ESP']},
 // Microplus maç sayfaları: 20 maçın adresi 1 Ocak 2027'de tek tek görüldü. otomatik: WhatsApp'ı sunucu göndersin mi (bu turnuvada hayır)
 mikro:{url:'https://results.microplustimingservices.com/WorldAquatics/2027/WorldCup/#/match-details/matchstats/ASM/1/',son:'DI1M',g:{A:'A01/1',B:'A01/2',1:'A02/1',2:'A03/1'}},
 otomatik:false,
 // İkinci tur grupları: üyeler, ilk grubun yeri, son sıralamanın başlangıcı
 second:{1:{m:['A1','A2','B1','B2'],from:1},2:{m:['A3','A4','B3','B4'],from:5}},
 // [gün, saat, beyaz başlık, mavi başlık, grup]. A1 = A grubu birincisi
 matches:[
 [1,'14:30','ITA','USA','A'],[1,'16:15','SRB','GRE','A'],[1,'18:00','HUN','ESP','B'],[1,'19:45','CRO','MNE','B'],
 [2,'14:30','USA','SRB','A'],[2,'16:15','GRE','ITA','A'],[2,'18:00','ESP','CRO','B'],[2,'19:45','MNE','HUN','B'],
 [3,'14:30','ITA','SRB','A'],[3,'16:15','GRE','USA','A'],[3,'18:00','HUN','CRO','B'],[3,'19:45','MNE','ESP','B'],
 [5,'14:30','B3','A4','2'],[5,'16:15','A3','B4','2'],[5,'18:00','B1','A2','1'],[5,'19:45','A1','B2','1'],
 [6,'11:00','B4','A4','2'],[6,'12:45','B3','A3','2'],[6,'14:30','B2','A2','1'],[6,'16:15','B1','A1','1']]
};
