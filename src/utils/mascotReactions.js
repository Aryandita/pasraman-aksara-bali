// Utilitas Otak Reaksi Proaktif ("Ikut Campur") Maskot Pasraman Bali (Bagus Sastra & Sekar Laksmi)

export const MASCOT_REACTIONS = {
  // --- Navigasi Tab Utama ---
  tab_home: {
    badge: '🏛️',
    expr: { bagus: 'happy', sekar: 'cheer' },
    bagus: 'Om Swastyastu, Semeton! Puniki Bale Utama pasraman. Ngiring puputang sesana rahina mangda geni jemet tetep murub!',
    sekar: 'Rahajeng rauh ring Bale Utama! Cingak sesana rahinane mangkin, yuk puputang sareng tiang mangda polih XP!'
  },
  tab_learn: {
    badge: '📜',
    expr: { bagus: 'curious', sekar: 'happy' },
    bagus: 'Ungkab Cakepan Sastra! 18 Aksara Wreastra, Gantungan, miwah Angka Bali sampun sayaga kaplajahin.',
    sekar: 'Hore, iraga ring Cakepan Lontar! Tulsuk aksara sane katuju anggen mirengang suarannyane nggih!'
  },
  tab_draw: {
    badge: '✍️',
    expr: { bagus: 'proud', sekar: 'cheer' },
    bagus: 'Sanggar Nyurat Lontar. Nyurat aksara nganggen pengrupak patut antuk manah sane ening lan dabdab.',
    sekar: 'Asik, iraga nyurat ring lontar mangkin! Pilihin mangsi sane leganin Semeton, yuk gores sareng tiang!'
  },
  tab_quiz: {
    badge: '⚔️',
    expr: { bagus: 'curious', sekar: 'cheer' },
    bagus: 'Kalangan Pasanggihan. Uji kaweruhan Semeton ring 4 mode pasanggihan sastra lontar puniki!',
    sekar: 'Galah pasanggihan! Semeton pasti prasida muputang kuis lan nyurat keping lengkarane!'
  },
  tab_profile: {
    badge: '👤',
    expr: { bagus: 'idle', sekar: 'proud' },
    bagus: 'Kaca Angga. Tureksa pratima lencana, tingkat kaweruhan, miwah setelan sinkronisasi cloud Semeton.',
    sekar: 'Puniki profil Semeton! Cingak lencana emas sane sampun kapolihang, becik pisan!'
  },

  // --- Filter Kategori Cakepan (LearnView) ---
  filter_all: {
    badge: '📚',
    expr: { bagus: 'idle', sekar: 'happy' },
    bagus: 'Mungkah samian soroh aksara Bali manut uger-uger cakepan pasraman.',
    sekar: 'Niki samian aksarannyane! Akeh pisan, yuk pelajahin siki-siki!'
  },
  filter_wreastra: {
    badge: 'ᬳ',
    expr: { bagus: 'proud', sekar: 'cheer' },
    bagus: '18 Aksara Wreastra (Ha ngantos Nya). Dasar utama pasang aksara Bali sane patut katatasang.',
    sekar: '18 Aksara Wreastra! Ha, Na, Ca, Ra, Ka... suarannyane becik pisan yening kapirengang!'
  },
  filter_swalalita: {
    badge: 'ᬓ᭄ᬱ',
    expr: { bagus: 'thinking', sekar: 'curious' },
    bagus: 'Aksara Swalalita kanggén nyurat basa Kawi, Jawi Kuna, miwah Sansekerta ring lontar kakawin.',
    sekar: 'Aksara Swalalita puniki kanggén kruna-kruna alus lan sastra kuna lho!'
  },
  filter_gantungan: {
    badge: '᭄',
    expr: { bagus: 'curious', sekar: 'happy' },
    bagus: 'Gantungan Aksara Bali. Magantung ring sor aksara mangda ngicalang suara vokal "a" sadurungnyane.',
    sekar: 'Gantungan puniki magantung ring beten aksara sane mati! Keren kan?'
  },
  filter_gempelan: {
    badge: '᭄ᬧ',
    expr: { bagus: 'thinking', sekar: 'curious' },
    bagus: 'Gempelan Sa lan Pa kasurat ring tengen aksara, nenten magantung ring sor sakadi gantungan tiosan.',
    sekar: 'Ingetang nggih, Gempelan Sa lan Pa magenah ring samping tengen, nenten ring beten!'
  },
  filter_pasang: {
    badge: 'ᬶ',
    expr: { bagus: 'proud', sekar: 'cheer' },
    bagus: 'Pangangge Suara miwah Tengenan. Uger-uger vokal i, u, e, o, pepet miwah cecek, tedung, surang.',
    sekar: 'Niki pengangge suara! Ulu anggen "i", suku anggen "u", lan tedung anggen suara panjang!'
  },
  filter_pangangge: {
    badge: 'ᬶ',
    expr: { bagus: 'proud', sekar: 'cheer' },
    bagus: 'Pangangge Suara miwah Tengenan. Uger-uger vokal i, u, e, o, pepet miwah cecek, tedung, surang.',
    sekar: 'Niki pengangge suara! Ulu anggen "i", suku anggen "u", lan tedung anggen suara panjang!'
  },
  filter_basa: {
    badge: '🗣️',
    expr: { bagus: 'proud', sekar: 'cheer' },
    bagus: 'Silabus Basa Bali Dasar. Pelajahin panyapa, tata krama, wilangan, miwah undag-undagan Sor Singgih Basa Bali.',
    sekar: 'Yuk malajah mabasa Bali sane alus lan becik saking Unit 1 ngantos Unit 4 sareng tiang!'
  },
  filter_nyalin: {
    badge: '✍️',
    expr: { bagus: 'curious', sekar: 'cheer' },
    bagus: 'Sanggar Nyalin Aksara. Ketik kruna Latin anggen ningalin sesuratan aksara miwah rincian kecapnyane.',
    sekar: 'Seru pisan! Ketik kruna napi manten, langsung dados Aksara Bali lengkap sareng uger-ugernyane!'
  },
  filter_angka: {
    badge: '᭑',
    expr: { bagus: 'thinking', sekar: 'curious' },
    bagus: 'Angka Bali (0–9). Ingetang patut kahapit antuk Carik Siki ring sasuratan lontar mangda nenten masiluman dados aksara.',
    sekar: 'Angka Bali ᭑ ᭒ ᭓! Mirib aksara kan? Nika mawinan patut kahapit Carik Siki ᭞ nggih!'
  },

  // --- Tabuh Rindik & Audio Controls ---
  bgm_on: {
    badge: '🎵',
    expr: { bagus: 'happy', sekar: 'cheer' },
    bagus: 'Laras Pelog Selisir tiing Rindik kapasang. Ngiring malajah antuk suasananing pasraman sane tenang.',
    sekar: 'Hore, tabuh Rindik muni! Asik pisan malajah kasarengin tetabuhan Bali!'
  },
  bgm_off: {
    badge: '🔇',
    expr: { bagus: 'idle', sekar: 'thinking' },
    bagus: 'Tabuh Rindik karerenang. Semeton prasida fokus ring sasuratan lontar.',
    sekar: 'Musik rindik karerenang nggih, mangda Semeton prasida fokus nenten kaganggu!'
  },
  bgm_vol_high: {
    badge: '🔊',
    expr: { bagus: 'happy', sekar: 'cheer' },
    bagus: 'Suaran tabuh Rindik katerangang. Tetabuhan Bali ngicalang leleh manah rikala malajah.',
    sekar: 'Suaran rindik kagediang! Tambah merdu lan tenang ring kuping!'
  },
  bgm_vol_low: {
    badge: '🔉',
    expr: { bagus: 'idle', sekar: 'happy' },
    bagus: 'Suaran tabuh Rindik kaalusan mangda nenten ngicalang konsentrasi sasuratan lontar.',
    sekar: 'Suaran rindik kasayangin alon-alon mangda luwih sayu!'
  },

  // --- Rupa (Tema Peteng / Galang) ---
  theme_dark: {
    badge: '🌙',
    expr: { bagus: 'proud', sekar: 'happy' },
    bagus: 'Rupa Wengi (Peteng) kapilih. Nyaman ring panyingakan rikala ngwacen lontar ring galah wengi.',
    sekar: 'Mode peteng aktif! Sakadi nyurat lontar ring pasraman kasunarin lampu damar!'
  },
  theme_light: {
    badge: '☀️',
    expr: { bagus: 'cheer', sekar: 'cheer' },
    bagus: 'Rupa Rahina (Galang) kapilih. Galang sakadi surya semeng ring Bali.',
    sekar: 'Mode galang aktif! Terang sakadi semeng ring pasraman, semangat!'
  },

  // --- Sanggar Nyurat (DrawView) ---
  canvas_clear: {
    badge: '🧹',
    expr: { bagus: 'curious', sekar: 'cheer' },
    bagus: 'Ental kaicalang malih dados resik. Ngiring susun reringgitan goresan pengrupak sane pinih becik!',
    sekar: 'Lontar sampun resik malih! Gores saking awal nggih, tiang yakin pasti langkung becik!'
  },
  canvas_drawing: {
    badge: '✍️',
    expr: { bagus: 'proud', sekar: 'cheer' },
    bagus: 'Kukuhang jeriji Semeton. Laras goresannyane mangda prasida nulad pola aksara.',
    sekar: 'Ih, mantap goresannyane! Terusang lemuhang tangan Semeton!'
  },
  guide_on: {
    badge: '👁️',
    expr: { bagus: 'idle', sekar: 'happy' },
    bagus: 'Mal pola kagelarang. Tulad bayangan aksara punika antuk goresan pengrupak.',
    sekar: 'Mal aksara kabuka! Malajah nulad mal puniki gampil pisan, yuk coba!'
  },
  guide_off: {
    badge: '⚡',
    expr: { bagus: 'proud', sekar: 'surprised' },
    bagus: 'Semeton wani nyurat tanpa mal pola! Puniki bukti kaweruhan sastra sane sujati.',
    sekar: 'Wih, wani nyurat tanpa bantuan pola mal! Semeton hebat pisan!'
  },

  // Pilihan Mangsi Ental
  color_tingkih: {
    badge: '🖤',
    expr: { bagus: 'proud', sekar: 'curious' },
    bagus: 'Mangsi Tingkih Selem kanggén. Selem pekat sakadi mangsi ental lontar kuna.',
    sekar: 'Mangsi selem klasik! Mirib serat lontar sujati ring museum!'
  },
  color_coklat: {
    badge: '🟤',
    expr: { bagus: 'idle', sekar: 'happy' },
    bagus: 'Mangsi Coklat Lontar alami. Ngicénin rasa getep daun ental sane mayusa.',
    sekar: 'Warna coklat lontar, anget sakadi don ental pasraman!'
  },
  color_prada: {
    badge: '✨',
    expr: { bagus: 'cheer', sekar: 'cheer' },
    bagus: 'Mangsi Prada Mas muser galang. Kanggén ring aksara suci miwah geguritan utama.',
    sekar: 'Warna emas prada! Mewah pisan, sakadi ukiran pura Bali!'
  },

  // --- Idle Chatter (Otomatis jika diam 18 detik) ---
  idle_chatter_1: {
    badge: '📜',
    expr: { bagus: 'curious', sekar: 'teasing' },
    bagus: 'Semeton sedek nimbang-nimbang? Unining Semeton, aksara Bali madué 18 aksara wianjana dasar sane mawasta Wreastra.',
    sekar: 'Eits, bengong nggih? Hehe, yuk lanjuting malajah! Tiang setata sayaga ngrencana iriki!'
  },
  idle_chatter_2: {
    badge: '🌿',
    expr: { bagus: 'thinking', sekar: 'curious' },
    bagus: 'Lontar Bali kasurat nganggen pengrupak ring don ental sane sampun katelepbang toya rempah miwah kumkuman.',
    sekar: 'Tahu nenten? Don ental punika saking punyan rontal (siwalan). Tahan ngantos panyiuan warsa lho!'
  },
  idle_chatter_3: {
    badge: '🛡️',
    expr: { bagus: 'proud', sekar: 'cheer' },
    bagus: 'Kruna sandi miwah catatan malajah Semeton kasimpen antuk aman ring pasraman puniki. Ngiring lanturang!',
    sekar: 'Ayo Semeton, genemang kayune! Siki aksara rahinane mangkin, benjang dados siki cakepan lontar!'
  }
};

/**
 * Mengambil reaksi maskot terformat berdasarkan kunci peristiwa
 * @param {string} key Kunci peristiwa (mis. 'tab_learn', 'bgm_on', 'idle_chatter_1')
 * @param {string} mascotId ID maskot ('bagus' atau 'sekar')
 * @param {string|null} customText Kalimat kustom opsional
 * @returns {{ expr: string, badge: string, text: string }}
 */
export function getReactionForKey(key, mascotId = 'bagus', customText = null) {
  const isSekar = mascotId === 'sekar';
  const entry = MASCOT_REACTIONS[key];

  if (!entry) {
    return {
      expr: 'happy',
      badge: '✨',
      text: customText || (isSekar
        ? 'Tiang sareng Semeton! Ngiring lanturang malajah aksara Baline!'
        : 'Tiang sayaga nampingin Semeton. Ngiring lanturang malajah sastra lontare.')
    };
  }

  const exprVal = typeof entry.expr === 'object' 
    ? (isSekar ? entry.expr.sekar : entry.expr.bagus) 
    : (entry.expr || 'happy');

  const textVal = customText || (isSekar ? entry.sekar : entry.bagus);

  return {
    expr: exprVal || 'happy',
    badge: entry.badge || '🌺',
    text: textVal || ''
  };
}
