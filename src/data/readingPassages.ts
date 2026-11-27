import type { ReadingPassage } from '../types';

export const BUILTIN_READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'a2-morning-routine',
    title: 'A Calm Morning Routine',
    subtitle: 'Günlük rutinler, alışkanlıklar ve zaman yönetimi üzerine akıcı bir başlangıç metni.',
    category: 'A2',
    estimatedMinutes: 3,
    sentences: [
      {
        id: 'a2-1',
        en: 'Every morning, I wake up early before the city becomes noisy.',
        tr: 'Her sabah, şehir gürültülü hale gelmeden erken uyanırım.',
      },
      {
        id: 'a2-2',
        en: 'First, I drink a large glass of water and open the window for fresh air.',
        tr: 'İlk olarak büyük bir bardak su içerim ve taze hava için pencereyi açarım.',
      },
      {
        id: 'a2-3',
        en: 'While my coffee is getting ready, I read five short English sentences aloud.',
        tr: 'Kahvem hazırlanırken beş kısa İngilizce cümleyi sesli okurum.',
      },
      {
        id: 'a2-4',
        en: 'I do not check social media during breakfast because it breaks my focus.',
        tr: 'Kahvaltı sırasında sosyal medyayı kontrol etmem çünkü odağımı bozar.',
      },
      {
        id: 'a2-5',
        en: 'Instead, I write down three clear goals for the day in my notebook.',
        tr: 'Bunun yerine, defterime gün için üç net hedef yazarım.',
      },
      {
        id: 'a2-6',
        en: 'This simple habit helps me feel calm, organized, and confident all morning.',
        tr: 'Bu basit alışkanlık tüm sabah boyunca sakin, düzenli ve özgüvenli hissetmeme yardımcı olur.',
      },
    ],
  },
  {
    id: 'b1-offline-work',
    title: 'Learning Anywhere Without Internet',
    subtitle: 'Çevrimdışı uygulamalar ve kısa mikro-oturumlarla dil öğrenme stratejileri.',
    category: 'B1',
    estimatedMinutes: 4,
    sentences: [
      {
        id: 'b1-1',
        en: 'Many commuters spend over an hour every day on trains or flights without reliable internet.',
        tr: 'Pek çok yolcu her gün güvenilir internetin olmadığı trenlerde veya uçuşlarda bir saatten fazla vakit geçirir.',
      },
      {
        id: 'b1-2',
        en: 'Instead of wasting that quiet time, you can turn it into a focused language studio.',
        tr: 'O sakin zamanı boşa harcamak yerine, onu odaklı bir dil stüdyosuna dönüştürebilirsiniz.',
      },
      {
        id: 'b1-3',
        en: 'When vocabulary cards and reading stories are stored locally on your device, they load instantly.',
        tr: 'Kelime kartları ve okuma hikayeleri cihazınızda yerel olarak saklandığında anında yüklenirler.',
      },
      {
        id: 'b1-4',
        en: 'Research shows that short fifteen-minute sessions work much better than rare marathon study nights.',
        tr: 'Araştırmalar, kısa on beş dakikalık oturumların nadir yapılan maraton çalışma gecelerinden çok daha iyi sonuç verdiğini gösteriyor.',
      },
      {
        id: 'b1-5',
        en: 'If you tap unfamiliar words in context, your brain builds stronger memory links naturally.',
        tr: 'Bağlam içindeki bilmediğiniz kelimelere dokunduğunuzda beyniniz doğal olarak daha güçlü hafıza bağları kurar.',
      },
      {
        id: 'b1-6',
        en: 'Over a few months, these small daily efforts add up to real speaking fluency.',
        tr: 'Birkaç ay içinde bu küçük günlük çabalar birikerek gerçek bir konuşma akıcılığına dönüşür.',
      },
    ],
  },
  {
    id: 'b2-designing-systems',
    title: 'Designing Resilient Mobile Software',
    subtitle: 'Modern mobil-öncelikli PWA mimarisi, hız ve kullanıcı deneyimi ilkeleri.',
    category: 'B2',
    estimatedMinutes: 5,
    sentences: [
      {
        id: 'b2-1',
        en: 'Building software for mobile devices requires far more than shrinking a desktop layout.',
        tr: 'Mobil cihazlar için yazılım geliştirmek, masaüstü düzenini küçültmekten çok daha fazlasını gerektirir.',
      },
      {
        id: 'b2-2',
        en: 'Most users interact with their phones using a single thumb while walking or commuting.',
        tr: 'Çoğu kullanıcı yürürken veya yolculuk ederken telefonlarıyla tek başparmak kullanarak etkileşim kurar.',
      },
      {
        id: 'b2-3',
        en: 'Therefore, placing primary navigation at the bottom of the screen dramatically improves comfort and speed.',
        tr: 'Bu nedenle ana navigasyonu ekranın altına yerleştirmek konforu ve hızı belirgin şekilde artırır.',
      },
      {
        id: 'b2-4',
        en: 'Equally critical is offline persistence: an application should never display a blank error page when the signal drops.',
        tr: 'Aynı derecede kritik olan bir diğer unsur çevrimdışı kalıcılıktır: sinyal kesildiğinde uygulama asla boş bir hata sayfası göstermemelidir.',
      },
      {
        id: 'b2-5',
        en: 'By combining Service Workers with IndexedDB, engineers deliver near-instant responsiveness across every platform.',
        tr: 'Mühendisler Service Worker’ları IndexedDB ile birleştirerek her platformda neredeyse anlık tepkisellik sunar.',
      },
      {
        id: 'b2-6',
        en: 'Ultimately, great architecture feels invisible because the user stays completely focused on their goal.',
        tr: 'Nihayetinde harika bir mimari görünmez hissettirir çünkü kullanıcı tamamen kendi hedefine odaklanır.',
      },
    ],
  },
  {
    id: 'tech-aviation-approach',
    title: 'Precision Approach & Cockpit Communication',
    subtitle: 'Havacılık İngilizcesi: yaklaşma prosedürleri, kule iletişimi ve uçuş emniyeti.',
    category: 'Teknik / Havacılık',
    estimatedMinutes: 5,
    sentences: [
      {
        id: 'av-1',
        en: 'Thirty minutes before landing, the flight crew begins the structured approach briefing in the cockpit.',
        tr: 'İnişten otuz dakika önce uçuş ekibi kokpitte yapılandırılmış yaklaşma brifingine başlar.',
      },
      {
        id: 'av-2',
        en: 'They verify weather visibility, surface wind speed, runway elevation, and backup fuel reserves.',
        tr: 'Hava görüş mesafesini, yüzey rüzgar hızını, pist rakımını ve yedek yakıt rezervlerini doğrularlar.',
      },
      {
        id: 'av-3',
        en: 'Air traffic control transmits clear vector instructions and assigns runway 35L for the final approach.',
        tr: 'Hava trafik kontrolü net yön vektörü talimatları iletir ve son yaklaşma için 35L pistini atar.',
      },
      {
        id: 'av-4',
        en: 'To prevent any misunderstanding on the radio frequency, pilots always read back critical altitudes and headings.',
        tr: 'Telsiz frekansında herhangi bir yanlış anlaşılmayı önlemek için pilotlar kritik irtifaları ve baş açılarını her zaman geri okur.',
      },
      {
        id: 'av-5',
        en: 'As the aircraft descends through light cloud layers, the first officer extends the flaps and deploys the landing gear.',
        tr: 'Uçak hafif bulut katmanlarından alçalırken ikinci pilot flapları açar ve iniş takımlarını indirir.',
      },
      {
        id: 'av-6',
        en: 'Once the crew confirms every item on the landing checklist, the captain guides the aircraft smoothly onto the runway threshold.',
        tr: 'Ekip iniş kontrol listesindeki her maddeyi onayladıktan sonra kaptan uçağı pist başına yumuşakça indirir.',
      },
    ],
  },
  {
    id: 'tech-turbine-maintenance',
    title: 'Predictive Engine Maintenance & Diagnostics',
    subtitle: 'Teknik İngilizce: sensör telemetrisi, önleyici bakım ve sistem güvenilirliği.',
    category: 'Teknik / Havacılık',
    estimatedMinutes: 4,
    sentences: [
      {
        id: 'tm-1',
        en: 'Modern turbine engines contain dozens of precision sensors that measure temperature, pressure, and vibration continuously.',
        tr: 'Modern türbin motorları, sıcaklığı, basıncı ve titreşimi sürekli ölçen onlarca hassas sensör içerir.',
      },
      {
        id: 'tm-2',
        en: 'During each flight, onboard computers record telemetry data and detect even the most subtle anomaly.',
        tr: 'Her uçuş sırasında uçak içi bilgisayarlar telemetri verilerini kaydeder ve en ince anomaliyi bile tespit eder.',
      },
      {
        id: 'tm-3',
        en: 'Before the aircraft even reaches the terminal gate, maintenance engineers receive a prioritized diagnostic report.',
        tr: 'Uçak daha terminal kapısına ulaşmadan bakım mühendisleri önceliklendirilmiş bir tanılama raporu alır.',
      },
      {
        id: 'tm-4',
        en: 'If a hydraulic valve shows early wear, technicians can inspect and replace the component without delaying the next departure.',
        tr: 'Bir hidrolik valf erken aşınma gösterirse teknisyenler bir sonraki kalkışı geciktirmeden parçayı inceleyip değiştirebilir.',
      },
      {
        id: 'tm-5',
        en: 'This proactive workflow significantly improves operational safety while reducing unplanned maintenance costs.',
        tr: 'Bu proaktif iş akışı, planlanmamış bakım maliyetlerini azaltırken operasyonel güvenliği önemli ölçüde artırır.',
      },
    ],
  },
];
