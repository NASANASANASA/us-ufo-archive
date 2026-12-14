const fs = require('fs');
const path = require('path');
const recordFormat = require('../assets/record-format.js');
const sitemapDates = require('./sitemap-dates.js');
const officialDownload = require('../assets/official-download.js');
const recordRelations = require('../assets/record-relations.js');
const searchContent = require('./record-search-content.js');
const showcaseHtml = require('./showcase-html.js');

const root = path.resolve(__dirname, '..');
const siteUrl = (process.env.SITE_URL || 'https://uap-archives.org').replace(/\/$/, '');
const assetVersion = '20261214-featured09';
const dutch = require('../assets/locale-nl.json');
const polish = require('../assets/locale-pl.json');
const extraLocales = {nl: dutch, pl: polish};
const siteLogoUrl = `${siteUrl}/assets/icons/icon-512.png`;
const servicesScript = prefix => `<script src="${prefix}assets/site-services.js?v=20261120-preview1"></script>`;
const adsenseClient = 'ca-pub-2222469808721720';
const adsenseSlot = '8548356239';
const generatedDirs = ['en', 'es', 'pt', 'fr', 'de', 'ru', 'ar', 'nl', 'pl', 'ja', 'ko', 'zh-Hans', 'zh-Hant'];
const extraStaticDirs = [];
const langPathPattern = new RegExp(`^/(${generatedDirs.join('|')})(/|$)`);
const langMenuCodes = {pl: 'pl', nl: 'nl', en: 'en', ja: 'ja', es: 'es', 'zh-Hans': 'cn', 'zh-Hant': 'tw', pt: 'pt', ru: 'ru', fr: 'fr', de: 'de', ko: 'ko', ar: 'ar'};

const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const indexingPilot = new Set(JSON.parse(read('assets/indexing-pilot-2026-12-10.json')).paths);
const ciaChineseText = JSON.parse(read('docs/translations/CIA-UAP-D027_zh.json'));
const interfaceText = require('node:vm').runInNewContext(read('assets/i18n-ui.js') + '\nUI_TEXT');
const recordDates = JSON.parse(read('assets/record-detail-dates.json')).records;
const officialRelations = JSON.parse(read('assets/record-relations.json'));
const videoSourceMetadata = JSON.parse(read('assets/video-source-metadata.json')).records;
const videoDurations = JSON.parse(read('assets/dvids-meta.json'));
const legacyArchiveRoutes = JSON.parse(read('assets/legacy-archive-routes.json'));
const clean = value => String(value || '').replace(/\u00a0/g, ' ').trim();
const key = value => clean(value).toLowerCase().replace(/[^a-z0-9]/g, '');
const esc = value => clean(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug = value => clean(value).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'unspecified';
const assetCode = value => (clean(value).match(/^[A-Z]+-UAP-(?:D|PR|VM)?\d+[A-Z]?/i)?.[0] || clean(value).split(',')[0]).toUpperCase().replace(/[^A-Z0-9]/g, '');
const staticPreviews = JSON.parse(read('assets/static-previews.json'));
const dvidsMp4 = (() => {
  try {
    const source = read('assets/dvids-map.js');
    return Object.fromEntries([...source.matchAll(/"(\d+)"\s*:\s*"([^"]+)"/g)].map(m => [m[1], m[2]]));
  } catch (error) {
    return {};
  }
})();
const officialDownloadVideos = {...dvidsMp4, ...JSON.parse(read('assets/official-video-downloads.json'))};
const relativePath = (value, depth) => /^https?:\/\//i.test(clean(value)) ? clean(value) : `${'../'.repeat(depth)}${clean(value)}`;

const releaseDownloadBundles = [
  {
    release: '01',
    date: '2026-05-08',
    documentsUrl: 'https://www.war.gov/medialink/ufo/bundle/Release_1.zip',
    documentsSize: '1.2GB',
    videosUrl: 'https://d34w7g4gy10iej.cloudfront.net/uapvideos.zip',
    videosSize: '1.3GB'
  },
  {
    release: '02',
    date: '2026-05-22',
    documentsUrl: 'https://www.war.gov/medialink/ufo/052226/release_02/release_02_document_bundle.zip',
    documentsSize: '70.1MB',
    videosUrl: 'https://d34w7g4gy10iej.cloudfront.net/uap052226.zip',
    videosSize: '5.6GB'
  },
  {
    release: '03',
    date: '2026-06-12',
    documentsUrl: 'https://www.war.gov/medialink/ufo/061226/release_03/release_03_documents.zip',
    documentsSize: '826MB',
    videosUrl: 'https://d34w7g4gy10iej.cloudfront.net/release_03/uap_videos_061226.zip',
    videosSize: '4.6GB'
  },
  {
    release: '04',
    date: '2026-07-10',
    documentsUrl: 'https://www.war.gov/medialink/ufo/071026/release_04/release_04_documents_071026.zip',
    documentsSize: '227MB',
    videosUrl: 'https://d34w7g4gy10iej.cloudfront.net/release_04/uap_release04_videos_071026.zip',
    videosSize: '1.4GB'
  },
  {
    release: '05',
    date: '2026-08-07',
    documentsUrl: 'https://www.war.gov/medialink/ufo/release_05/Aug_07/release_05_Aug_07_documents.zip',
    documentsSize: '130MB',
    videosUrl: 'https://d34w7g4gy10iej.cloudfront.net/release_05/uap_videos_080726.zip',
    videosSize: '513MB'
  },
  {
    release: '06',
    date: '2026-09-18',
    documentsUrl: 'https://www.war.gov/medialink/ufo/sept-18/release-06/documents_release_06_sept_18_2026.zip',
    documentsSize: '2.23GB',
    videosUrl: 'https://d34w7g4gy10iej.cloudfront.net/release_06/pursue_vids_091826.zip',
    videosSize: '1.4GB'
  },
  {
    release: '07',
    date: '2026-10-23',
    documentsUrl: 'https://www.war.gov/medialink/ufo/release-07/documents_release_07_oct_23_2026.zip',
    documentsSize: '325MB'
  },
  {
    release: '08',
    date: '2026-11-20',
    documentsUrl: 'https://www.war.gov/medialink/ufo/release_08_documents.zip',
    documentsSize: '296MB',
    videosUrl: 'https://d34w7g4gy10iej.cloudfront.net/release_08/videos_112026_uap.zip',
    videosSize: '29MB'
  },
  {
    release: '09',
    date: '2026-12-11',
    documentsUrl: 'https://www.war.gov/medialink/ufo/121126/release-09/documents_release09_dec-11.zip',
    documentsSize: '370MB',
    videosUrl: 'https://d34w7g4gy10iej.cloudfront.net/release_09/uap-videos-release09.zip',
    videosSize: '645MB'
  }
];

function bundleFilename(bundle, type) { return `release_${bundle.release}_${type}.zip`; }
const documentBundleSources = JSON.parse(read('assets/release-document-bundles.json'));
for (const bundle of releaseDownloadBundles) {
  const source = documentBundleSources[bundle.release];
  if (!source || source.officialSourceUrl !== bundle.documentsUrl || source.downloadSource !== 'official')
    throw new Error(`Official document bundle source missing: ${bundle.release}`);
}
function documentBundleUrl(bundle) { return bundle.documentsUrl; }

function noVideosLabel(lang) {
  if (extraLocales[lang]) return extraLocales[lang].build.labels.noVideosLabel;
  return ({en: 'No videos in this release', es: 'Esta publicación no incluye videos', pt: 'Este lote não inclui vídeos', fr: 'Cette publication ne contient aucune vidéo', de: 'Diese Veröffentlichung enthält keine Videos', ru: 'В этом выпуске нет видео', ar: 'لا توجد مقاطع فيديو في هذا الإصدار', ja: 'この公開分に動画はありません', ko: '이번 공개에는 동영상이 없습니다', 'zh-Hans': '本批次无视频', 'zh-Hant': '本批次無影片'})[lang];
}

function downloadsLabel(lang) {
  if (extraLocales[lang]) return extraLocales[lang].build.labels.downloadsLabel;
  return ({
    en: 'Downloads',
    es: 'Descargas',
    pt: 'Downloads',
    fr: 'Téléchargements',
    de: 'Downloads',
    ru: 'Загрузки',
    ar: 'التنزيلات',
    ja: 'ダウンロード',
    ko: '다운로드',
    'zh-Hans': '下载',
    'zh-Hant': '下載'
  })[lang] || 'Downloads';
}

function navAboutLabel(lang) {
  if (extraLocales[lang]) return extraLocales[lang].build.labels.navAboutLabel;
  return ({
    en: 'About',
    es: 'Acerca del sitio',
    pt: 'Sobre',
    fr: 'À propos',
    de: 'Über',
    ru: 'О проекте',
    ar: 'حول',
    ja: 'このサイトについて',
    ko: '소개',
    'zh-Hans': '关于本站',
    'zh-Hant': '關於本站'
  })[lang] || 'About';
}

function brandSubtitleLabel(lang) {
  if (extraLocales[lang]) return extraLocales[lang].build.labels.brandSubtitleLabel;
  return ({
    en: 'U.S. government record mirror',
    es: 'Espejo de registros del Gobierno de EE. UU.',
    pt: 'Espelho do Arquivo do Governo dos EUA',
    fr: 'Miroir des archives du gouvernement des États-Unis',
    de: 'Spiegel des US-Regierungsarchivs',
    ru: 'Зеркало архива правительства США',
    ar: 'مرآة أرشيف الحكومة الأمريكية',
    ja: '米国政府記録ミラー',
    ko: '미국 정부 아카이브 미러',
    'zh-Hans': '美国政府档案中文镜像',
    'zh-Hant': '美國政府檔案中文鏡像'
  })[lang] || 'U.S. government record mirror';
}

function navSourceLabel(lang) {
  if (extraLocales[lang]) return extraLocales[lang].build.labels.navSourceLabel;
  return ({
    en: 'Official UFO Archive ↗',
    es: 'Archivo UFO Oficial ↗',
    pt: 'Arquivo UFO Oficial ↗',
    fr: 'Archives UFO officielles ↗',
    de: 'Offizielles UFO-Archiv ↗',
    ru: 'Официальный архив НЛО ↗',
    ar: 'أرشيف UFO الرسمي ↗',
    ja: '公式UFO記録 ↗',
    ko: '공식 UFO 아카이브 ↗',
    'zh-Hans': '官方UFO档案 ↗',
    'zh-Hant': '官方UFO檔案 ↗'
  })[lang] || 'Official UFO Archive ↗';
}

function downloadsCopy(lang) {
  if (extraLocales[lang]) return extraLocales[lang].build.labels.downloadsCopy;
  return ({
    en: {
      title: 'Release Downloads',
      intro: 'Download official full release bundles for public U.S. government UAP records.',
      documents: 'documents',
      videos: 'videos',
      release: 'Release',
      date: 'Release date'
    },
    es: {
      title: 'Descargas por publicación',
      intro: 'Descarga los paquetes oficiales completos de las publicaciones UAP del Gobierno de EE. UU.',
      documents: 'documentos',
      videos: 'videos',
      release: 'Publicación',
      date: 'Fecha de publicación'
    },
    pt: {
      title: 'Downloads por publicação',
      intro: 'Baixe os pacotes oficiais completos das publicações UAP do governo dos EUA.',
      documents: 'documentos',
      videos: 'vídeos',
      release: 'Publicação',
      date: 'Data de publicação'
    },
    fr: {
      title: 'Téléchargements par publication',
      intro: 'Téléchargez les lots officiels complets des publications UAP du gouvernement des États-Unis.',
      documents: 'documents',
      videos: 'vidéos',
      release: 'Publication',
      date: 'Date de publication'
    },
    de: {
      title: 'Downloads nach Veröffentlichung',
      intro: 'Laden Sie die offiziellen vollständigen Pakete der öffentlichen UAP-Veröffentlichungen der US-Regierung herunter.',
      documents: 'Dokumente',
      videos: 'Videos',
      release: 'Veröffentlichung',
      date: 'Veröffentlichungsdatum'
    },
    ru: {
      title: 'Загрузки по выпускам',
      intro: 'Скачайте официальные полные пакеты публичных материалов UAP правительства США.',
      documents: 'документы',
      videos: 'видео',
      release: 'Выпуск',
      date: 'Дата выпуска'
    },
    ar: {
      title: 'تنزيلات الإصدارات',
      intro: 'نزّل الحزم الرسمية الكاملة لإصدارات UAP العامة من الحكومة الأمريكية.',
      documents: 'الوثائق',
      videos: 'الفيديوهات',
      release: 'الإصدار',
      date: 'تاريخ الإصدار'
    },
    ja: {
      title: '公開回別ダウンロード',
      intro: '米国政府が公開したUAP記録の公式一括ファイルをダウンロードできます。',
      documents: '文書',
      videos: '動画',
      release: '公開回',
      date: '公開日'
    },
    ko: {
      title: '공개 배치 다운로드',
      intro: '미국 정부가 공개한 UAP 기록의 공식 전체 배치 파일을 다운로드합니다.',
      documents: '문서',
      videos: '동영상',
      release: '공개 배치',
      date: '공개일'
    },
    'zh-Hans': {
      title: '批次下载',
      intro: '下载美国政府公开 UAP 档案的官方完整批次压缩包。',
      documents: '文件',
      videos: '视频',
      release: '公开批次',
      date: '公开日期'
    },
    'zh-Hant': {
      title: '批次下載',
      intro: '下載美國政府公開 UAP 檔案的官方完整批次壓縮包。',
      documents: '檔案',
      videos: '影片',
      release: '公開批次',
      date: '公開日期'
    }
  })[lang] || ({
    title: 'Release Downloads',
    intro: 'Download official full release bundles for public U.S. government UAP records.',
    documents: 'documents',
    videos: 'videos',
    release: 'Release',
    date: 'Release date'
  });
}

const seoText = {
  en: {
    release04Title: 'Release 04 UAP Records',
    release04Intro: 'Browse all 40 public UAP records from the fourth official release, including videos, images, PDFs, incident metadata, and official source links.',
    videosTitle: 'UAP Videos',
    videosIntro: 'Browse public U.S. government UAP video records with local playback when available, official descriptions, related records, and source downloads.',
    pdfsTitle: 'UAP PDF Records',
    pdfsIntro: 'Browse public U.S. government UAP PDF records, source documents, record metadata, related files, and official archive links.',
    imagesTitle: 'UAP Images',
    imagesIntro: 'Browse public U.S. government UAP image records, still frames, digital renderings, supporting metadata, and official archive links.',
    browseRelease04: 'Release 04 records',
    browseVideos: 'UAP videos',
    browsePdfs: 'PDF records',
    browseImages: 'Image records',
    mediaDetails: 'Media details',
    mediaDetailsIntro: 'This page indexes the record type, source agency, release batch, incident date, incident location, official source, and available public media for search and reference.',
    homeDescription: 'Search the UAP archive for 602 public U.S. government UFO/UAP records, including UAP release records, videos, images, PDF source documents, incident metadata, agencies, locations, related records, and official source links.'
  },
  es: {
    release04Title: 'Registros UAP de la publicación 04',
    release04Intro: 'Consulta los 40 registros UAP públicos de la cuarta publicación oficial, con videos, imágenes, PDF, metadatos del incidente y enlaces a la fuente oficial.',
    videosTitle: 'Videos UAP',
    videosIntro: 'Consulta videos UAP públicos del Gobierno de EE. UU. con reproducción local cuando está disponible, descripciones oficiales, registros relacionados y descargas de origen.',
    pdfsTitle: 'Registros PDF UAP',
    pdfsIntro: 'Consulta documentos PDF UAP públicos del Gobierno de EE. UU., metadatos, archivos relacionados y enlaces al archivo oficial.',
    imagesTitle: 'Imágenes UAP',
    imagesIntro: 'Consulta imágenes UAP públicas, fotogramas, recreaciones digitales, metadatos y enlaces al archivo oficial.',
    browseRelease04: 'Registros de publicación 04',
    browseVideos: 'Videos UAP',
    browsePdfs: 'Registros PDF',
    browseImages: 'Registros de imagen',
    mediaDetails: 'Detalles multimedia',
    mediaDetailsIntro: 'Esta página indexa el tipo de registro, agencia fuente, publicación, fecha, lugar, fuente oficial y medios públicos disponibles para búsqueda y referencia.',
    homeDescription: 'Busca 602 registros públicos UFO/UAP del Gobierno de EE. UU., videos, imágenes y PDF de nueve publicaciones oficiales, con agencias, fechas, lugares, registros relacionados y enlaces oficiales.'
  },
  pt: {
    release04Title: 'Registros UAP da publicação 04',
    release04Intro: 'Explore os 40 registros UAP públicos da quarta publicação oficial, incluindo vídeos, imagens, PDFs, metadados do incidente e links oficiais.',
    videosTitle: 'Vídeos UAP',
    videosIntro: 'Explore vídeos UAP públicos do governo dos EUA com reprodução local quando disponível, descrições oficiais, registros relacionados e downloads.',
    pdfsTitle: 'Registros PDF UAP',
    pdfsIntro: 'Explore documentos PDF UAP públicos do governo dos EUA, metadados, arquivos relacionados e links oficiais.',
    imagesTitle: 'Imagens UAP',
    imagesIntro: 'Explore imagens UAP públicas, quadros de vídeo, renderizações digitais, metadados e links oficiais.',
    browseRelease04: 'Registros da publicação 04',
    browseVideos: 'Vídeos UAP',
    browsePdfs: 'Registros PDF',
    browseImages: 'Registros de imagem',
    mediaDetails: 'Detalhes da mídia',
    mediaDetailsIntro: 'Esta página indexa tipo de registro, agência, lote, data, local, fonte oficial e mídia pública disponível para pesquisa e referência.',
    homeDescription: 'Pesquise 602 registros públicos UFO/UAP do governo dos EUA, vídeos, imagens e PDFs de nove publicações oficiais, com agências, datas, locais, registros relacionados e links oficiais.'
  },
  fr: {
    release04Title: 'Archives UAP de la publication 04',
    release04Intro: 'Parcourez les 40 archives UAP publiques de la quatrième publication officielle, avec vidéos, images, PDF, métadonnées et liens officiels.',
    videosTitle: 'Vidéos UAP',
    videosIntro: 'Parcourez les vidéos UAP publiques du gouvernement des États-Unis avec lecture locale lorsque disponible, descriptions officielles, archives liées et téléchargements.',
    pdfsTitle: 'Archives PDF UAP',
    pdfsIntro: 'Parcourez les documents PDF UAP publics du gouvernement des États-Unis, leurs métadonnées, fichiers liés et liens officiels.',
    imagesTitle: 'Images UAP',
    imagesIntro: 'Parcourez les images UAP publiques, captures, rendus numériques, métadonnées et liens officiels.',
    browseRelease04: 'Archives publication 04',
    browseVideos: 'Vidéos UAP',
    browsePdfs: 'Archives PDF',
    browseImages: 'Archives image',
    mediaDetails: 'Détails du média',
    mediaDetailsIntro: 'Cette page indexe le type, l’agence, la publication, la date, le lieu, la source officielle et les médias publics disponibles.',
    homeDescription: 'Recherchez 602 archives publiques UFO/UAP du gouvernement des États-Unis, vidéos, images et PDF issus de neuf publications officielles, avec agences, dates, lieux, archives liées et sources officielles.'
  },
  de: {
    release04Title: 'UAP-Unterlagen Veröffentlichung 04',
    release04Intro: 'Durchsuchen Sie alle 40 öffentlichen UAP-Unterlagen der vierten offiziellen Veröffentlichung mit Videos, Bildern, PDFs, Metadaten und Quellenlinks.',
    videosTitle: 'UAP-Videos',
    videosIntro: 'Durchsuchen Sie öffentliche UAP-Videos der US-Regierung mit lokaler Wiedergabe, offiziellen Beschreibungen, verwandten Unterlagen und Downloads.',
    pdfsTitle: 'UAP-PDF-Unterlagen',
    pdfsIntro: 'Durchsuchen Sie öffentliche UAP-PDF-Dokumente der US-Regierung, Metadaten, verwandte Dateien und offizielle Archivlinks.',
    imagesTitle: 'UAP-Bilder',
    imagesIntro: 'Durchsuchen Sie öffentliche UAP-Bilder, Standbilder, digitale Darstellungen, Metadaten und offizielle Archivlinks.',
    browseRelease04: 'Veröffentlichung 04',
    browseVideos: 'UAP-Videos',
    browsePdfs: 'PDF-Unterlagen',
    browseImages: 'Bildunterlagen',
    mediaDetails: 'Mediendetails',
    mediaDetailsIntro: 'Diese Seite indexiert Typ, Behörde, Veröffentlichung, Datum, Ort, offizielle Quelle und verfügbare öffentliche Medien.',
    homeDescription: 'Durchsuchen Sie 602 öffentliche UFO/UAP-Unterlagen der US-Regierung mit Videos, Bildern und PDFs aus neun offiziellen Veröffentlichungen, inklusive Behörden, Daten, Orte, verwandter Einträge und Quellenlinks.'
  },
  ru: {
    release04Title: 'Материалы UAP выпуска 04',
    release04Intro: 'Просмотрите все 40 публичных материалов UAP из четвертого официального выпуска: видео, изображения, PDF, метаданные и официальные ссылки.',
    videosTitle: 'Видео UAP',
    videosIntro: 'Просмотрите публичные видео UAP правительства США с локальным воспроизведением, официальными описаниями, связанными материалами и загрузками.',
    pdfsTitle: 'PDF-материалы UAP',
    pdfsIntro: 'Просмотрите публичные PDF-документы UAP правительства США, метаданные, связанные файлы и официальные ссылки.',
    imagesTitle: 'Изображения UAP',
    imagesIntro: 'Просмотрите публичные изображения UAP, кадры, цифровые реконструкции, метаданные и официальные ссылки.',
    browseRelease04: 'Материалы выпуска 04',
    browseVideos: 'Видео UAP',
    browsePdfs: 'PDF-материалы',
    browseImages: 'Изображения',
    mediaDetails: 'Сведения о медиа',
    mediaDetailsIntro: 'Страница индексирует тип записи, ведомство, выпуск, дату, место, официальный источник и доступные публичные медиа.',
    homeDescription: 'Поиск по 602 публичным материалам UFO/UAP правительства США: видео, изображения и PDF из девяти официальных выпусков, ведомства, даты, места, связанные записи и официальные ссылки.'
  },
  ar: {
    release04Title: 'سجلات UAP الإصدار 04',
    release04Intro: 'تصفح جميع سجلات UAP العامة الأربعين من الإصدار الرسمي الرابع، بما في ذلك الفيديو والصور وملفات PDF والبيانات وروابط المصدر الرسمي.',
    videosTitle: 'فيديوهات UAP',
    videosIntro: 'تصفح فيديوهات UAP العامة من حكومة الولايات المتحدة مع تشغيل محلي عند توفره، وأوصاف رسمية وسجلات مرتبطة وتنزيلات.',
    pdfsTitle: 'سجلات PDF الخاصة بـ UAP',
    pdfsIntro: 'تصفح وثائق PDF العامة الخاصة بـ UAP من حكومة الولايات المتحدة مع البيانات والملفات المرتبطة والروابط الرسمية.',
    imagesTitle: 'صور UAP',
    imagesIntro: 'تصفح صور UAP العامة واللقطات والعروض الرقمية والبيانات والروابط الرسمية.',
    browseRelease04: 'سجلات الإصدار 04',
    browseVideos: 'فيديوهات UAP',
    browsePdfs: 'سجلات PDF',
    browseImages: 'سجلات الصور',
    mediaDetails: 'تفاصيل الوسائط',
    mediaDetailsIntro: 'تفهرس هذه الصفحة نوع السجل والجهة والإصدار والتاريخ والموقع والمصدر الرسمي والوسائط العامة المتاحة.',
    homeDescription: 'ابحث في 602 سجلا عاما عن UFO/UAP من الحكومة الأمريكية، تشمل فيديوهات وصورا وملفات PDF من تسعة إصدارات رسمية، مع الجهات والتواريخ والمواقع والسجلات المرتبطة وروابط المصادر الرسمية.'
  },
  ja: {
    release04Title: '第4回公開UAP記録',
    release04Intro: '第4回公式公開に含まれる40件のUAP記録を、動画、画像、PDF、事件メタデータ、公式リンクとともに閲覧できます。',
    videosTitle: 'UAP動画',
    videosIntro: '米国政府が公開したUAP動画を、利用可能なローカル再生、公式説明、関連記録、ダウンロードとともに閲覧できます。',
    pdfsTitle: 'UAP PDF記録',
    pdfsIntro: '米国政府のUAP PDF資料、メタデータ、関連ファイル、公式アーカイブリンクを閲覧できます。',
    imagesTitle: 'UAP画像',
    imagesIntro: '公開UAP画像、静止画、デジタル再現、メタデータ、公式リンクを閲覧できます。',
    browseRelease04: '第4回公開記録',
    browseVideos: 'UAP動画',
    browsePdfs: 'PDF記録',
    browseImages: '画像記録',
    mediaDetails: 'メディア詳細',
    mediaDetailsIntro: 'このページは記録種別、機関、公開回、事件日、場所、公式ソース、利用可能な公開メディアを検索と参照のために整理しています。',
    homeDescription: '米国政府が公開した602件のUFO/UAP記録、動画、画像、PDF資料を9回の公式公開、機関、日付、場所、関連記録、公式ソースリンクから検索できます。'
  },
  ko: {
    release04Title: '4차 공개 UAP 기록',
    release04Intro: '네 번째 공식 공개의 40개 UAP 기록을 영상, 이미지, PDF, 사건 메타데이터, 공식 출처 링크와 함께 볼 수 있습니다.',
    videosTitle: 'UAP 영상',
    videosIntro: '미국 정부 공개 UAP 영상을 가능한 경우 로컬 재생, 공식 설명, 관련 기록, 다운로드와 함께 볼 수 있습니다.',
    pdfsTitle: 'UAP PDF 기록',
    pdfsIntro: '미국 정부의 공개 UAP PDF 문서, 메타데이터, 관련 파일, 공식 아카이브 링크를 볼 수 있습니다.',
    imagesTitle: 'UAP 이미지',
    imagesIntro: '공개 UAP 이미지, 정지 프레임, 디지털 렌더링, 메타데이터, 공식 링크를 볼 수 있습니다.',
    browseRelease04: '4차 공개 기록',
    browseVideos: 'UAP 영상',
    browsePdfs: 'PDF 기록',
    browseImages: '이미지 기록',
    mediaDetails: '미디어 세부정보',
    mediaDetailsIntro: '이 페이지는 검색과 참조를 위해 기록 유형, 기관, 공개 회차, 날짜, 위치, 공식 출처, 사용 가능한 공개 미디어를 색인합니다.',
    homeDescription: '미국 정부가 공개한 602개 UFO/UAP 기록, 영상, 이미지, PDF 문서를 아홉 차례 공식 공개, 기관, 날짜, 위치, 관련 기록, 공식 출처 링크별로 검색합니다.'
  },
  'zh-Hans': {
    release04Title: '第四批 UAP 公开档案',
    release04Intro: '浏览第四批官方公开的 40 条 UAP 档案，包括视频、图片、PDF、事件元数据和美国官方来源链接。',
    videosTitle: 'UAP 视频档案',
    videosIntro: '浏览美国政府公开的 UAP 视频档案；可用时支持本地播放，并保留官方说明、相关档案和下载链接。',
    pdfsTitle: 'UAP PDF 档案',
    pdfsIntro: '浏览美国政府公开的 UAP PDF 原始文件、档案元数据、相关文件和官方来源链接。',
    imagesTitle: 'UAP 图片档案',
    imagesIntro: '浏览美国政府公开的 UAP 图片、视频截图、数字重绘、元数据和官方来源链接。',
    browseRelease04: '第四批档案',
    browseVideos: 'UAP 视频',
    browsePdfs: 'PDF 档案',
    browseImages: '图片档案',
    mediaDetails: '媒体信息',
    mediaDetailsIntro: '本页为搜索和查阅整理档案类型、发布机构、公开批次、事件日期、事件地点、官方来源以及可用的公开媒体。',
    homeDescription: 'UAP 档案库是一个检索美国政府 UFO/UAP 公开档案的 UAP 网站，收录 602 条 UAP 档案，包括视频、图片、PDF 原始文件、公开批次、事件日期、地点、机构、相关记录和官方来源链接。'
  },
  'zh-Hant': {
    release04Title: '第四批 UAP 公開檔案',
    release04Intro: '瀏覽第四批官方公開的 40 筆 UAP 檔案，包括影片、圖片、PDF、事件元資料和美國官方來源連結。',
    videosTitle: 'UAP 影片檔案',
    videosIntro: '瀏覽美國政府公開的 UAP 影片檔案；可用時支援本地播放，並保留官方說明、相關檔案和下載連結。',
    pdfsTitle: 'UAP PDF 檔案',
    pdfsIntro: '瀏覽美國政府公開的 UAP PDF 原始文件、檔案元資料、相關文件和官方來源連結。',
    imagesTitle: 'UAP 圖片檔案',
    imagesIntro: '瀏覽美國政府公開的 UAP 圖片、影片截圖、數位重繪、元資料和官方來源連結。',
    browseRelease04: '第四批檔案',
    browseVideos: 'UAP 影片',
    browsePdfs: 'PDF 檔案',
    browseImages: '圖片檔案',
    mediaDetails: '媒體資訊',
    mediaDetailsIntro: '本頁為搜尋和查閱整理檔案類型、發布機構、公開批次、事件日期、事件地點、官方來源以及可用的公開媒體。',
    homeDescription: 'UAP 檔案庫是一個檢索美國政府 UFO/UAP 公開檔案的 UAP 網站，收錄 602 筆 UAP 檔案，包括影片、圖片、PDF 原始文件、公開批次、事件日期、地點、機構、相關記錄和官方來源連結。'
  }
};

function manualAdSlot(name = 'inline') {
  return `<section class="uap-ad-slot uap-ad-slot-${name}" aria-label="Advertisement">
      <ins class="adsbygoogle"
           style="display:block"
           data-ad-client="${adsenseClient}"
           data-ad-slot="${adsenseSlot}"
           data-ad-format="auto"
           data-full-width-responsive="true"></ins>
      <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
    </section>`;
}

function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], n = text[i + 1];
    if (c === '"' && quoted && n === '"') {
      cell += '"';
      i++;
    } else if (c === '"') {
      quoted = !quoted;
    } else if (c === ',' && !quoted) {
      row.push(cell);
      cell = '';
    } else if ((c === '\n' || c === '\r') && !quoted) {
      if (cell || row.length) {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = '';
      }
      if (c === '\r' && n === '\n') i++;
    } else {
      cell += c;
    }
  }
  if (cell || row.length) rows.push([...row, cell]);
  const headers = (rows.shift() || []).map(key);
  return rows
    .filter(r => r.some(clean))
    .map(r => Object.fromEntries(headers.map((h, i) => [h, clean(r[i])])));
}

function field(row, names) {
  for (const name of names) {
    const value = row[key(name)];
    if (value) return clean(value);
  }
  return '';
}

function urls(value) {
  return clean(value).split('|').map(clean).filter(Boolean);
}

function absolute(value) {
  value = clean(value);
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  if (/^\/\//.test(value)) return `https:${value}`;
  if (value.startsWith('/')) return `https://www.war.gov${value}`;
  return value;
}

function youtubeId(value) {
  value = clean(value);
  if (!value) return '';
  const direct = value.match(/^[A-Za-z0-9_-]{11}$/);
  if (direct) return direct[0];
  const match = value.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i);
  return match ? match[1] : '';
}

function youtubeEmbedUrl(value) {
  const id = youtubeId(value);
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : '';
}

function normalize(row, index, translations) {
  const releaseDate = field(row, ['release date', 'releaseDate']);
  const releaseMap = {
    '5/8/26': 'RELEASE 01',
    '5/8/2026': 'RELEASE 01',
    '05/08/2026': 'RELEASE 01',
    '5/22/26': 'RELEASE 02',
    '5/22/2026': 'RELEASE 02',
    '05/22/2026': 'RELEASE 02',
    '6/12/26': 'RELEASE 03',
    '6/12/2026': 'RELEASE 03',
    '06/12/2026': 'RELEASE 03',
    '7/10/26': 'RELEASE 04',
    '7/10/2026': 'RELEASE 04',
    '07/10/2026': 'RELEASE 04',
    '8/7/26': 'RELEASE 05',
    '8/7/2026': 'RELEASE 05',
    '08/07/2026': 'RELEASE 05',
    '8/8/26': 'RELEASE 05',
    '8/8/2026': 'RELEASE 05',
    '08/08/2026': 'RELEASE 05',
    '9/18/26': 'RELEASE 06',
    '9/18/2026': 'RELEASE 06',
    '09/18/2026': 'RELEASE 06',
    '10/23/26': 'RELEASE 07',
    '10/23/2026': 'RELEASE 07',
    '11/20/2026': 'RELEASE 08',
    '11/20/26': 'RELEASE 08',
    '12/11/26': 'RELEASE 09',
    '12/11/2026': 'RELEASE 09'
  };
  const officialType = field(row, ['type']).trim().toUpperCase();
  const assetLink = absolute(field(row, ['pdf | image link', 'pdf image link']));
  const found = Object.values(row)
    .flatMap(urls)
    .filter(v => /^https?:\/\//i.test(v) || /^\/|^Portals\//i.test(v) || /\.(pdf|mp4|webm|mov|m4v|ogg|jpg|jpeg|png|gif|webp)(\?|$)/i.test(v))
    .map(v => absolute(v.startsWith('Portals/') ? `/${v}` : v));
  const pick = re => found.filter(v => re.test(v.split('?')[0]));
  const doc = (officialType === 'PDF' ? assetLink : '') ||
    absolute(field(row, ['document url', 'documentUrl', 'document link', 'download url', 'file url', 'document', 'download', 'file'])) ||
    pick(/\.pdf$/i)[0] || '';
  const dvidsId = field(row, ['dvids video id']);
  const dvidsPage = dvidsId ? `https://www.dvidshub.net/video/${dvidsId}` : '';
  const imageRaw = (officialType === 'IMG' ? assetLink : '') || field(row, ['modal image', 'image url', 'imageUrl', 'image link', 'thumbnail url', 'poster url', 'image', 'thumbnail', 'poster']);
  const imageUrl = imageRaw ? urls(imageRaw).map(absolute).join('|') : pick(/\.(jpg|jpeg|png|gif|webp)$/i).join('|');
  const videoRaw = field(row, ['video url', 'videoUrl', 'video link', 'media url', 'video', 'media']);
  const youtubeRaw = field(row, ['youtube url', 'youtubeUrl', 'youtube link', 'youtube video', 'youtube id', 'youtubeId', 'youtube']) ||
    youtubeId(videoRaw) ||
    found.find(youtubeId) ||
    '';
  const youtubeUrl = youtubeEmbedUrl(youtubeRaw);

  const dvidsVideo = dvidsId && dvidsMp4[dvidsId] ? dvidsMp4[dvidsId] : '';
  let videoUrl = [
    ...(dvidsVideo ? [dvidsVideo] : []),
    ...(videoRaw ? urls(videoRaw).map(absolute) : pick(/\.(mp4|webm|mov|m4v|ogg)$/i)),

  ].filter(Boolean).join('|');
  const recordId = field(row, ['asset file name', 'title', 'assetFileName']);
  const recordRelease = field(row, ['release']) || releaseMap[releaseDate] || releaseDate;
  const preview = staticPreviews[recordId];
  if (officialType === 'VID' || officialType === 'AUD') videoUrl = officialDownload.select({id: recordId, type: officialType, dvidsId}, recordDates, officialDownloadVideos);
  const r2Document = null;
  const r2Image = preview?.preview ? {url: preview.preview, previewKind: preview.previewKind} : null;
  const ext = (doc.split('?')[0].match(/\.([a-z0-9]+)$/i)?.[1] || r2Document?.type || officialType || 'PDF').replace('.', '').toUpperCase();
  return {
    index,
    id: recordId,
    slug: slug(recordId),
    agency: field(row, ['agency']) || 'U.S. Government',
    release: recordRelease,
    releaseDate,
    incidentDate: field(row, ['incident date', 'incidentDate']) || 'N/A',
    detailDate: recordFormat.detailDate({id: recordId, incidentDate: field(row, ['incident date', 'incidentDate'])}, recordDates),
    incidentLocation: (field(row, ['incident location', 'incidentLocation']) || 'N/A').replace(/\bWesten United States\b/g, 'Western United States'),
    type: officialType || (dvidsId ? 'VID' : (imageUrl && !doc ? 'IMG' : ext)),
    description: field(row, ['description blurb', 'description', 'video description', 'record description', 'caption']),
    sourceUrl: doc || dvidsPage || (officialType === 'IMG' ? assetLink : '') || imageUrl || videoUrl || youtubeUrl || found[0] || 'https://www.war.gov/UFO/',
    documentUrl: doc,
    r2DocumentUrl: r2Document?.url || '',
    r2ImageUrl: r2Image?.url || '',
    previewKind: r2Image?.previewKind || '',
    videoUrl,
    youtubeUrl,
    imageUrl,
    videoPairing: field(row, ['video pairing']),
    pdfPairing: field(row, ['pdf pairing']),
    dvidsId,
    videoMetadata: videoSourceMetadata[dvidsId || recordDates[recordFormat.titleKey(recordId)]?.dvidsId] || {},
    virin: field(row, ['image virin', 'virin']),
    redaction: /^(true|yes)$/i.test(field(row, ['redaction'])),
    altText: field(row, ['image alt text','alt text','altText']),
    i18n: Object.fromEntries(generatedDirs.filter(lang => lang !== 'en').map(lang => [lang, translations[lang]?.[index] || {}]))
  };
}

const text = {
  en: {
    lang: 'en',
    name: 'English',
    home: 'UAP Public Archive',
    language: 'Language',
    archive: 'Archive',
    notice: 'This is an unofficial public mirror and research index. Official record text and media are sourced from public U.S. government releases.',
    summary: 'Structured Summary',
    official: 'Official Description',
    records: 'Records',
    agency: 'Agency',
    release: 'Release',
    date: 'Incident Date',
    location: 'Incident Location',
    type: 'Type',
    source: 'Open Official Source',
    downloadCurrent: 'Download file ↓',
    backToList: 'Back to Archive',
    all: 'All Records',
    byAgency: 'Records by agency',
    byYear: 'Records by year',
    byLocation: 'Records by location',
    byType: 'Records by type',
    indexes: 'Indexes',
    related: 'Related archive indexes',
    relatedMedia: 'Related records',
    generated: 'Static SEO index generated from official U.S. government UAP release data.',
    descriptionPrefix: 'Official U.S. government UAP archive record',
    redactionNotice: "Redactions have been made to protect the identity of eyewitnesses, the location of government facilities, or potentially sensitive information about military sites not related to UAP. No redactions have been made to any files released under President Trump's directive concerning information about the nature or existence of any encounter reported as a UAP or related phenomena."
  },
  ja: {
    lang: 'ja',
    name: '日本語',
    home: 'UAP公開アーカイブ',
    language: '言語',
    archive: 'アーカイブ',
    notice: 'このサイトは非公式の公開ミラーおよび調査用インデックスです。公式記録の本文とメディアは、米国政府の公開資料に基づいています。',
    summary: '構造化要約',
    official: '公式説明',
    records: '記録',
    agency: '公開機関',
    release: '公開回',
    date: '事件日',
    location: '事件場所',
    type: '種類',
    source: '公式ソースを開く',
    downloadCurrent: 'ファイルをダウンロード ↓',
    backToList: 'アーカイブへ戻る',
    all: '全記録',
    byAgency: '機関別記録',
    byYear: '年別記録',
    byLocation: '場所別記録',
    byType: '種類別記録',
    indexes: '索引',
    related: '関連アーカイブ索引',
    relatedMedia: '関連記録',
    generated: '米国政府のUAP公開データから生成した静的SEO索引です。',
    descriptionPrefix: '米国政府UAP公開アーカイブ記録',
    redactionNotice: '目撃者の身元、政府施設の位置、またはUAPと無関係な軍事施設に関する機微情報を保護するため、黒塗り処理が行われています。UAPまたは関連現象として報告された遭遇の性質や存在に関する情報について、トランプ大統領の指令に基づき公開されたファイルには黒塗り処理は行われていません。'
  },
  es: {
    lang: 'es',
    name: 'Español',
    home: 'Archivo público UAP',
    language: 'Idioma',
    archive: 'Archivo',
    notice: 'Este sitio es un espejo público no oficial y un índice de investigación. El texto oficial y los medios proceden de publicaciones públicas del Gobierno de Estados Unidos.',
    summary: 'Resumen estructurado',
    official: 'Descripción oficial',
    records: 'registros',
    agency: 'Agencia',
    release: 'Publicación',
    date: 'Fecha del incidente',
    location: 'Lugar del incidente',
    type: 'Tipo',
    source: 'Abrir fuente oficial',
    downloadCurrent: 'Descargar archivo ↓',
    backToList: 'Volver al archivo',
    all: 'Todos los registros',
    byAgency: 'Registros por agencia',
    byYear: 'Registros por año',
    byLocation: 'Registros por lugar',
    byType: 'Registros por tipo',
    indexes: 'Índices',
    related: 'Índices relacionados',
    relatedMedia: 'Registros relacionados',
    generated: 'Índice SEO estático generado a partir de datos oficiales de publicaciones UAP del Gobierno de Estados Unidos.',
    descriptionPrefix: 'Registro del archivo público UAP del Gobierno de Estados Unidos',
    redactionNotice: 'Se han realizado censuras para proteger la identidad de testigos, la ubicación de instalaciones gubernamentales o información potencialmente sensible sobre sitios militares no relacionados con UAP. No se han realizado censuras en archivos publicados bajo la directiva del presidente Trump sobre información relativa a la naturaleza o existencia de cualquier encuentro reportado como UAP o fenómenos relacionados.'
  },
  'zh-Hans': {
    lang: 'zh-CN',
    name: '简体中文',
    home: 'UAP 公开档案',
    language: '语言',
    archive: '档案库',
    notice: '本站为非官方公开镜像与研究索引。官方记录文字和媒体均来自美国政府公开发布资料，中文内容仅作翻译与信息整理。',
    summary: '结构化摘要',
    official: '美国官网说明译文',
    records: '条记录',
    agency: '发布机构',
    release: '公布批次',
    date: '事件日期',
    location: '事件地点',
    type: '类型',
    source: '查看美国官网档案',
    downloadCurrent: '下载本档案↓',
    backToList: '返回档案库',
    all: '全部记录',
    byAgency: '按机构浏览',
    byYear: '按年份浏览',
    byLocation: '按地点浏览',
    byType: '按类型浏览',
    indexes: '索引',
    related: '相关索引',
    relatedMedia: '相关档案',
    generated: '根据美国政府 UAP 公开数据生成的静态 SEO 索引。',
    descriptionPrefix: '美国政府 UAP 公开档案记录',
    redactionNotice: '为保护目击者身份、政府设施位置，或与不明异常现象（UAP）无关的军事场所敏感信息，本文件已作涂黑处理。根据特朗普总统关于任何被报告为UAP或相关现象的事件之性质或存在信息的指令所发布的文件，均未作任何涂黑处理。'
  },
  'zh-Hant': {
    lang: 'zh-TW',
    name: '繁體中文',
    home: 'UAP 公開檔案',
    language: '語言',
    archive: '檔案庫',
    notice: '本站為非官方公開鏡像與研究索引。官方記錄文字和媒體均來自美國政府公開發布資料，中文內容僅作翻譯與資訊整理。',
    summary: '結構化摘要',
    official: '美國官網說明譯文',
    records: '條記錄',
    agency: '發布機構',
    release: '公佈批次',
    date: '事件日期',
    location: '事件地點',
    type: '類型',
    source: '檢視美國官網檔案',
    downloadCurrent: '下載本檔案↓',
    backToList: '返回檔案庫',
    all: '全部記錄',
    byAgency: '按機構瀏覽',
    byYear: '按年份瀏覽',
    byLocation: '按地點瀏覽',
    byType: '按類型瀏覽',
    indexes: '索引',
    related: '相關索引',
    relatedMedia: '相關檔案',
    generated: '根據美國政府 UAP 公開資料生成的靜態 SEO 索引。',
    descriptionPrefix: '美國政府 UAP 公開檔案記錄',
    redactionNotice: '為保護目擊者身分、政府設施位置，或與不明異常現象（UAP）無關的軍事場所敏感資訊，本檔案已作塗黑處理。依據川普總統關於任何被報告為UAP或相關現象之事件性質或存在資訊之指令所發布的檔案，均未作任何塗黑處理。'
  },
  pt: {
    lang: 'pt',
    name: 'Português',
    home: 'Arquivo Público UAP',
    language: 'Idioma',
    archive: 'Arquivo',
    notice: 'Este site é um espelho público não oficial e índice de pesquisa. Textos e mídias oficiais vêm de divulgações públicas do governo dos EUA.',
    summary: 'Resumo estruturado',
    official: 'Descrição oficial',
    records: 'registros',
    agency: 'Agência',
    release: 'Lote',
    date: 'Data do incidente',
    location: 'Local do incidente',
    type: 'Tipo',
    source: 'Ver arquivo oficial dos EUA',
    downloadCurrent: 'Baixar este arquivo↓',
    backToList: 'Voltar ao arquivo',
    all: 'Todos os registros',
    byAgency: 'Registros por agência',
    byYear: 'Registros por ano',
    byLocation: 'Registros por local',
    byType: 'Registros por tipo',
    indexes: 'Índices',
    related: 'Índices relacionados',
    relatedMedia: 'Registros relacionados',
    generated: 'Índice SEO estático gerado a partir de dados oficiais de divulgações UAP do governo dos EUA.',
    descriptionPrefix: 'Registro do arquivo público UAP do governo dos EUA',
    redactionNotice: 'Redações foram feitas para proteger a identidade de testemunhas, a localização de instalações governamentais ou informações sensíveis sobre locais militares não relacionados a UAP. Nenhuma redação foi feita em arquivos divulgados sob a diretiva do Presidente Trump sobre informações relativas à natureza ou existência de encontros relatados como UAP ou fenômenos relacionados.'
  },
  ru: {
    lang: 'ru',
    name: 'Русский',
    home: 'Публичный архив UAP',
    language: 'Язык',
    archive: 'Архив',
    notice: 'Этот сайт является неофициальным публичным зеркалом и исследовательским индексом. Официальные тексты и медиа взяты из публичных релизов правительства США.',
    summary: 'Структурированное резюме',
    official: 'Официальное описание',
    records: 'записей',
    agency: 'Ведомство',
    release: 'Пакет',
    date: 'Дата события',
    location: 'Место события',
    type: 'Тип',
    source: 'Открыть официальный архив США',
    downloadCurrent: 'Скачать этот файл↓',
    backToList: 'Вернуться в архив',
    all: 'Все записи',
    byAgency: 'Записи по ведомствам',
    byYear: 'Записи по годам',
    byLocation: 'Записи по месту',
    byType: 'Записи по типу',
    indexes: 'Индексы',
    related: 'Связанные индексы',
    relatedMedia: 'Связанные записи',
    generated: 'Статический SEO-индекс, созданный по официальным данным релизов UAP правительства США.',
    descriptionPrefix: 'Запись публичного архива UAP правительства США',
    redactionNotice: 'Редактирование было выполнено для защиты личности очевидцев, местоположения государственных объектов или чувствительной информации о военных объектах, не связанных с UAP. В файлах, опубликованных в соответствии с директивой президента Трампа о сведениях, касающихся природы или существования встреч, заявленных как UAP или связанные явления, редактирование не выполнялось.'
  },
  fr: {
    lang: 'fr',
    name: 'Français',
    home: 'Archive publique UAP',
    language: 'Langue',
    archive: 'Archive',
    notice: 'Ce site est un miroir public non officiel et un index de recherche. Les textes et médias officiels proviennent de publications publiques du gouvernement des États-Unis.',
    summary: 'Résumé structuré',
    official: 'Description officielle',
    records: 'enregistrements',
    agency: 'Agence',
    release: 'Publication',
    date: "Date de l'incident",
    location: "Lieu de l'incident",
    type: 'Type',
    source: "Voir l'archive officielle des États-Unis",
    downloadCurrent: 'Télécharger ce fichier↓',
    backToList: "Retour aux archives",
    all: 'Tous les enregistrements',
    byAgency: 'Enregistrements par agence',
    byYear: 'Enregistrements par année',
    byLocation: 'Enregistrements par lieu',
    byType: 'Enregistrements par type',
    indexes: 'Index',
    related: 'Index connexes',
    relatedMedia: 'Enregistrements connexes',
    generated: 'Index SEO statique généré à partir des données officielles de publication UAP du gouvernement des États-Unis.',
    descriptionPrefix: "Enregistrement de l'archive publique UAP du gouvernement des États-Unis",
    redactionNotice: "Des occultations ont été effectuées pour protéger l'identité des témoins, l'emplacement des installations gouvernementales ou des informations sensibles sur des sites militaires sans rapport avec les UAP. Aucune occultation n'a été faite dans les fichiers publiés en vertu de la directive du président Trump concernant les informations relatives à la nature ou à l'existence de toute rencontre signalée comme UAP ou phénomène connexe."
  },
  de: {
    lang: 'de',
    name: 'Deutsch',
    home: 'Öffentliches UAP-Archiv',
    language: 'Sprache',
    archive: 'Archiv',
    notice: 'Diese Website ist ein inoffizieller öffentlicher Spiegel und Forschungsindex. Offizielle Texte und Medien stammen aus öffentlichen Veröffentlichungen der US-Regierung.',
    summary: 'Strukturierte Zusammenfassung',
    official: 'Offizielle Beschreibung',
    records: 'Einträge',
    agency: 'Behörde',
    release: 'Veröffentlichung',
    date: 'Ereignisdatum',
    location: 'Ereignisort',
    type: 'Typ',
    source: 'Offizielles US-Archiv ansehen',
    downloadCurrent: 'Diese Datei herunterladen↓',
    backToList: 'Zurück zum Archiv',
    all: 'Alle Einträge',
    byAgency: 'Einträge nach Behörde',
    byYear: 'Einträge nach Jahr',
    byLocation: 'Einträge nach Ort',
    byType: 'Einträge nach Typ',
    indexes: 'Indexe',
    related: 'Verwandte Indexe',
    relatedMedia: 'Verwandte Einträge',
    generated: 'Statischer SEO-Index aus offiziellen UAP-Veröffentlichungsdaten der US-Regierung.',
    descriptionPrefix: 'Eintrag im öffentlichen UAP-Archiv der US-Regierung',
    redactionNotice: 'Schwärzungen wurden vorgenommen, um die Identität von Augenzeugen, den Standort von Regierungseinrichtungen oder potenziell sensible Informationen über nicht mit UAP verbundene Militärstandorte zu schützen. An Dateien, die gemäß der Anweisung von Präsident Trump zu Informationen über Art oder Existenz von als UAP oder verwandte Phänomene gemeldeten Begegnungen veröffentlicht wurden, wurden keine Schwärzungen vorgenommen.'
  },
  ko: {
    lang: 'ko',
    name: '한국어',
    home: 'UAP 공개 아카이브',
    language: '언어',
    archive: '아카이브',
    notice: '이 사이트는 비공식 공개 미러 및 연구 색인입니다. 공식 기록 텍스트와 미디어는 미국 정부의 공개 자료를 기반으로 합니다.',
    summary: '구조화 요약',
    official: '공식 설명',
    records: '개 기록',
    agency: '기관',
    release: '공개 배치',
    date: '사건 날짜',
    location: '사건 장소',
    type: '유형',
    source: '미국 공식 아카이브 보기',
    downloadCurrent: '이 파일 다운로드↓',
    backToList: '아카이브로 돌아가기',
    all: '전체 기록',
    byAgency: '기관별 기록',
    byYear: '연도별 기록',
    byLocation: '장소별 기록',
    byType: '유형별 기록',
    indexes: '색인',
    related: '관련 색인',
    relatedMedia: '관련 기록',
    generated: '미국 정부 UAP 공개 데이터로 생성한 정적 SEO 색인입니다.',
    descriptionPrefix: '미국 정부 UAP 공개 아카이브 기록',
    redactionNotice: '목격자의 신원, 정부 시설 위치 또는 UAP와 관련 없는 군사 시설에 대한 민감한 정보를 보호하기 위해 삭제 처리가 이루어졌습니다. UAP 또는 관련 현상으로 보고된 조우의 성격이나 존재에 관한 트럼프 대통령의 지시에 따라 공개된 파일에는 삭제 처리가 이루어지지 않았습니다.'
  },
  ar: {
    lang: 'ar',
    name: 'العربية',
    home: 'أرشيف UAP العام',
    language: 'اللغة',
    archive: 'الأرشيف',
    notice: 'هذا الموقع مرآة عامة غير رسمية وفهرس بحثي. النصوص والوسائط الرسمية مأخوذة من إصدارات عامة للحكومة الأمريكية.',
    summary: 'ملخص منظم',
    official: 'الوصف الرسمي',
    records: 'سجلات',
    agency: 'الجهة',
    release: 'دفعة الإصدار',
    date: 'تاريخ الحادثة',
    location: 'موقع الحادثة',
    type: 'النوع',
    source: 'عرض الأرشيف الرسمي الأمريكي',
    downloadCurrent: 'تنزيل هذا الملف↓',
    backToList: 'العودة إلى الأرشيف',
    all: 'جميع السجلات',
    byAgency: 'السجلات حسب الجهة',
    byYear: 'السجلات حسب السنة',
    byLocation: 'السجلات حسب الموقع',
    byType: 'السجلات حسب النوع',
    indexes: 'الفهارس',
    related: 'فهارس ذات صلة',
    relatedMedia: 'سجلات ذات صلة',
    generated: 'فهرس SEO ثابت تم إنشاؤه من بيانات إصدارات UAP الرسمية للحكومة الأمريكية.',
    descriptionPrefix: 'سجل من أرشيف UAP العام للحكومة الأمريكية',
    redactionNotice: 'تمت عمليات الحجب لحماية هوية شهود العيان وموقع المرافق الحكومية والمعلومات الحساسة المتعلقة بالمواقع العسكرية غير المرتبطة بـ UAP. لم تُجرَ أي عمليات حجب على الملفات الصادرة بموجب توجيه الرئيس ترامب بشأن المعلومات المتعلقة بطبيعة أو وجود لقاءات مُبلغ عنها كـ UAP أو ظواهر ذات صلة.'
  }
};

const legalPages = {
  privacy: {
    en: {
      title: 'Privacy Policy',
      description: 'Privacy policy for the unofficial UAP Public Archive mirror.',
      body: [
        ['Overview', 'This site is an unofficial public mirror and research index for UAP-related records released through public U.S. government channels. We do not require user accounts and we do not ask visitors to submit personal information in order to browse the archive.'],
        ['Advertising and Cookies', 'This site may use Google AdSense or other third-party advertising services. Google and its partners may use cookies or similar technologies to serve ads, measure ad performance, limit repeated ads, and personalize advertising where permitted by law. Visitors can manage ad personalization through Google Ads Settings and browser cookie controls.'],
        ['Analytics and Logs', 'Hosting providers, content delivery networks, browsers, and security services may automatically process standard technical information such as IP address, browser type, device information, referring pages, requested URLs, and timestamps. This information is used for security, reliability, diagnostics, and aggregate traffic analysis.'],
        ['External Links', 'Archive records link to original U.S. government sources and other media hosts. Those external websites are governed by their own privacy policies and are not controlled by this site.'],
        ['Contact', 'For privacy questions, correction requests, or source-related issues, use the contact page linked in the footer.']
      ]
    },
    ja: {
      title: 'プライバシーポリシー',
      description: '非公式UAP公開アーカイブミラーのプライバシーポリシーです。',
      body: [
        ['概要', 'このサイトは、米国政府の公開資料に基づくUAP関連記録の非公式ミラーおよび調査用インデックスです。閲覧にユーザー登録は不要で、個人情報の入力も求めません。'],
        ['広告とCookie', 'このサイトではGoogle AdSenseなどの第三者広告サービスを使用する場合があります。Googleおよびそのパートナーは、広告配信、効果測定、表示回数制御、法令で認められる範囲でのパーソナライズのためにCookie等を使用することがあります。'],
        ['ログと解析', 'ホスティング事業者や配信ネットワークは、IPアドレス、ブラウザ、端末情報、参照元、URL、時刻などの技術情報を処理する場合があります。'],
        ['外部リンク', '記録ページは米国政府の原資料や外部メディアにリンクします。外部サイトにはそれぞれのプライバシーポリシーが適用されます。'],
        ['連絡', 'プライバシー、訂正、出典に関する連絡は、フッターの連絡ページをご利用ください。']
      ]
    },
    es: {
      title: 'Política de privacidad',
      description: 'Política de privacidad del espejo no oficial del Archivo público UAP.',
      body: [
        ['Resumen', 'Este sitio es un espejo público no oficial y un índice de investigación de registros relacionados con UAP publicados por canales públicos del Gobierno de Estados Unidos. No requiere cuentas de usuario ni solicita datos personales para navegar.'],
        ['Publicidad y cookies', 'Este sitio puede usar Google AdSense u otros servicios publicitarios de terceros. Google y sus socios pueden usar cookies o tecnologías similares para mostrar anuncios, medir rendimiento, limitar repeticiones y personalizar publicidad cuando la ley lo permita.'],
        ['Registros y análisis', 'Los proveedores de alojamiento y distribución pueden procesar información técnica estándar como dirección IP, navegador, dispositivo, páginas de referencia, URL solicitadas y hora de acceso.'],
        ['Enlaces externos', 'Los registros enlazan a fuentes oficiales del Gobierno de EE. UU. y otros sitios de medios. Esos sitios se rigen por sus propias políticas de privacidad.'],
        ['Contacto', 'Para preguntas de privacidad, correcciones o asuntos de fuentes, use la página de contacto enlazada en el pie de página.']
      ]
    },
    'zh-Hans': {
      title: '隐私政策',
      description: 'UAP 公开档案非官方镜像网站的隐私政策。',
      body: [
        ['概述', '本站是基于美国政府公开渠道资料建立的非官方 UAP 档案镜像与研究索引。浏览档案无需注册账号，本站也不会要求访问者提交个人信息。'],
        ['广告与 Cookie', '本站可能使用 Google AdSense 或其他第三方广告服务。Google 及其合作伙伴可能使用 Cookie 或类似技术用于广告投放、效果衡量、限制重复展示，以及在法律允许范围内进行个性化广告。访问者可通过 Google 广告设置和浏览器 Cookie 设置进行管理。'],
        ['日志与技术信息', '托管服务、内容分发网络、浏览器和安全服务可能自动处理标准技术信息，例如 IP 地址、浏览器类型、设备信息、来源页面、请求 URL 和访问时间。这些信息用于安全、稳定性、诊断和汇总流量分析。'],
        ['外部链接', '档案记录会链接到美国政府原始来源和外部媒体网站。外部网站由其自身隐私政策约束，本站无法控制。'],
        ['联系方式', '如有隐私、纠错或来源相关问题，请使用页脚中的联系方式页面。']
      ]
    },
    'zh-Hant': {
      title: '隱私政策',
      description: 'UAP 公開檔案非官方鏡像網站的隱私政策。',
      body: [
        ['概述', '本站是基於美國政府公開渠道資料建立的非官方 UAP 檔案鏡像與研究索引。瀏覽檔案無需註冊帳號，本站也不會要求訪問者提交個人資訊。'],
        ['廣告與 Cookie', '本站可能使用 Google AdSense 或其他第三方廣告服務。Google 及其合作夥伴可能使用 Cookie 或類似技術用於廣告投放、效果衡量、限制重複展示，以及在法律允許範圍內進行個人化廣告。訪問者可透過 Google 廣告設定和瀏覽器 Cookie 設定進行管理。'],
        ['日誌與技術資訊', '託管服務、內容分發網路、瀏覽器和安全服務可能自動處理標準技術資訊，例如 IP 位址、瀏覽器類型、裝置資訊、來源頁面、請求 URL 和訪問時間。這些資訊用於安全、穩定性、診斷和匯總流量分析。'],
        ['外部連結', '檔案記錄會連結到美國政府原始來源和外部媒體網站。外部網站由其自身隱私政策約束，本站無法控制。'],
        ['聯絡方式', '如有隱私、訂正或來源相關問題，請使用頁腳中的聯絡方式頁面。']
      ]
    }
  },
  about: {
    en: {title: 'About This Archive', description: 'About the unofficial multilingual UAP Public Archive mirror for U.S. government UFO/UAP records.', body: [['Purpose', 'This site organizes public U.S. government UFO/UAP records into searchable, multilingual archive pages for research, reference, and source verification.'], ['Source Basis', 'Record titles, descriptions, metadata, files, images, and videos are based on public government releases. Each record keeps a link to the original official source when available.'], ['Unofficial Status', 'This site is not operated by the U.S. government and does not represent any government agency. When translation or formatting differs from the official source, the English official source prevails.']]},
    ja: {title: 'このサイトについて', description: '米国政府UFO/UAP記録の非公式多言語UAP公開アーカイブミラーについて。', body: [['目的', 'このサイトは、米国政府が公開したUFO/UAP関連記録を検索可能な多言語アーカイブとして整理し、調査、参照、出典確認に利用できるようにするものです。'], ['出典', '記録名、説明、メタデータ、ファイル、画像、動画は公開された政府資料に基づきます。可能な限り各記録に公式原典リンクを残しています。'], ['非公式サイト', 'このサイトは米国政府によって運営されておらず、政府機関を代表しません。翻訳や整形に差異がある場合は英語の公式原文を優先します。']]},
    es: {title: 'Acerca del archivo', description: 'Acerca del espejo multilingüe no oficial de registros UFO/UAP del Gobierno de EE. UU.', body: [['Propósito', 'Este sitio organiza registros públicos UFO/UAP del Gobierno de Estados Unidos en páginas de archivo buscables y multilingües para investigación, consulta y verificación de fuentes.'], ['Base de fuentes', 'Los títulos, descripciones, metadatos, archivos, imágenes y videos se basan en publicaciones gubernamentales públicas. Cada registro conserva un enlace a la fuente oficial original cuando está disponible.'], ['Estado no oficial', 'Este sitio no es operado por el Gobierno de EE. UU. ni representa a ninguna agencia gubernamental. Si existe discrepancia, prevalece la fuente oficial en inglés.']]},
    pt: {title: 'Sobre este arquivo', description: 'Sobre o espelho multilíngue não oficial de registros UFO/UAP do governo dos EUA.', body: [['Objetivo', 'Este site organiza registros públicos UFO/UAP do governo dos Estados Unidos em páginas pesquisáveis e multilíngues para pesquisa, consulta e verificação de fontes.'], ['Base das fontes', 'Títulos, descrições, metadados, arquivos, imagens e vídeos são baseados em publicações governamentais públicas. Cada registro mantém um link para a fonte oficial original quando disponível.'], ['Status não oficial', 'Este site não é operado pelo governo dos EUA e não representa nenhuma agência governamental. Quando houver diferença de tradução ou formatação, a fonte oficial em inglês prevalece.']]},
    fr: {title: 'À propos du site', description: 'À propos du miroir multilingue non officiel des archives UFO/UAP du gouvernement des États-Unis.', body: [['Objectif', 'Ce site organise les archives publiques UFO/UAP du gouvernement des États-Unis en pages consultables et multilingues pour la recherche, la référence et la vérification des sources.'], ['Sources', 'Les titres, descriptions, métadonnées, fichiers, images et vidéos reposent sur des publications gouvernementales publiques. Chaque fiche conserve un lien vers la source officielle originale lorsqu’il est disponible.'], ['Statut non officiel', 'Ce site n’est pas exploité par le gouvernement des États-Unis et ne représente aucune agence gouvernementale. En cas de différence de traduction ou de mise en forme, la source officielle en anglais prévaut.']]},
    de: {title: 'Über dieses Archiv', description: 'Über den inoffiziellen mehrsprachigen Spiegel für UFO/UAP-Unterlagen der US-Regierung.', body: [['Zweck', 'Diese Website organisiert öffentliche UFO/UAP-Unterlagen der US-Regierung als durchsuchbare, mehrsprachige Archivseiten für Recherche, Nachschlagezwecke und Quellenprüfung.'], ['Quellenbasis', 'Titel, Beschreibungen, Metadaten, Dateien, Bilder und Videos beruhen auf öffentlichen Regierungsveröffentlichungen. Jeder Eintrag behält nach Möglichkeit einen Link zur ursprünglichen offiziellen Quelle.'], ['Inoffizieller Status', 'Diese Website wird nicht von der US-Regierung betrieben und vertritt keine Regierungsbehörde. Bei Unterschieden in Übersetzung oder Formatierung gilt die offizielle englische Quelle.']]},
    ru: {title: 'О сайте', description: 'О неофициальном многоязычном зеркале материалов UFO/UAP правительства США.', body: [['Назначение', 'Сайт организует публичные материалы UFO/UAP правительства США в доступные для поиска многоязычные архивные страницы для исследования, справки и проверки источников.'], ['Источники', 'Названия, описания, метаданные, файлы, изображения и видео основаны на публичных правительственных публикациях. Для каждой записи по возможности сохраняется ссылка на официальный первоисточник.'], ['Неофициальный статус', 'Сайт не управляется правительством США и не представляет какое-либо государственное ведомство. При расхождениях в переводе или оформлении приоритет имеет официальный английский источник.']]},
    ko: {title: '사이트 소개', description: '미국 정부 UFO/UAP 기록의 비공식 다국어 UAP 공개 아카이브 미러에 대한 설명.', body: [['목적', '이 사이트는 미국 정부가 공개한 UFO/UAP 관련 기록을 검색 가능한 다국어 아카이브 페이지로 정리하여 연구, 참고, 출처 확인에 사용할 수 있게 합니다.'], ['자료 출처', '기록 제목, 설명, 메타데이터, 파일, 이미지, 동영상은 공개된 정부 자료를 기반으로 합니다. 가능한 경우 각 기록은 원본 공식 출처 링크를 유지합니다.'], ['비공식 상태', '이 사이트는 미국 정부가 운영하지 않으며 어떤 정부 기관도 대표하지 않습니다. 번역이나 형식이 공식 출처와 다를 경우 영어 공식 원문이 우선합니다.']]},
    ar: {title: 'حول هذا الأرشيف', description: 'حول المرآة متعددة اللغات غير الرسمية لسجلات UFO/UAP الحكومية الأمريكية.', body: [['الغرض', 'ينظم هذا الموقع سجلات UFO/UAP العامة الصادرة عن الحكومة الأمريكية في صفحات أرشيف قابلة للبحث ومتعددة اللغات لأغراض البحث والرجوع والتحقق من المصادر.'], ['أساس المصادر', 'تستند العناوين والأوصاف والبيانات الوصفية والملفات والصور ومقاطع الفيديو إلى إصدارات حكومية عامة. يحتفظ كل سجل برابط إلى المصدر الرسمي الأصلي عندما يكون متاحا.'], ['حالة غير رسمية', 'لا تدير الحكومة الأمريكية هذا الموقع ولا يمثل أي وكالة حكومية. عند وجود اختلاف في الترجمة أو التنسيق، تكون الأولوية للمصدر الرسمي باللغة الإنجليزية.']]},
    'zh-Hans': {title: '关于本站', description: '关于美国政府 UFO/UAP 公开档案中文镜像与多语言 UAP 档案库。', body: [['网站目的', '本站将美国政府公开发布的 UFO/UAP 相关档案整理为可检索、多语言的档案页面，供研究、查阅和来源核验使用。'], ['资料来源', '档案标题、说明、元数据、文件、图片和视频均基于美国政府公开发布资料。每条记录在可用情况下保留美国官方原始来源链接。'], ['非官方声明', '本站并非美国政府运营，也不代表任何政府机构。翻译或排版与官方来源存在差异时，以英文官方原文为准。']]},
    'zh-Hant': {title: '關於本站', description: '關於美國政府 UFO/UAP 公開檔案中文鏡像與多語言 UAP 檔案庫。', body: [['網站目的', '本站將美國政府公開發布的 UFO/UAP 相關檔案整理為可檢索、多語言的檔案頁面，供研究、查閱和來源核驗使用。'], ['資料來源', '檔案標題、說明、元資料、文件、圖片和影片均基於美國政府公開發布資料。每條記錄在可用情況下保留美國官方原始來源連結。'], ['非官方聲明', '本站並非美國政府營運，也不代表任何政府機構。翻譯或排版與官方來源存在差異時，以英文官方原文為準。']]}
  },
  contact: {
    en: {title: 'Contact', description: 'Contact information for corrections, source issues, and privacy questions.', body: [['Contact Method', 'For corrections, broken links, privacy questions, or source concerns, open a public issue on the project repository.'], ['Repository', 'GitHub: https://github.com/NASANASANASA/us-ufo-archive'], ['What to Include', 'Please include the page URL, record title, original source URL if relevant, and a concise explanation of the issue.']]},
    ja: {title: '連絡先', description: '訂正、出典、プライバシーに関する連絡先。', body: [['連絡方法', '訂正、リンク切れ、プライバシー、出典に関する連絡は、プロジェクトのGitHubリポジトリで公開Issueを作成してください。'], ['リポジトリ', 'GitHub: https://github.com/NASANASANASA/us-ufo-archive'], ['記載事項', 'ページURL、記録名、関連する原典URL、問題の簡潔な説明を含めてください。']]},
    es: {title: 'Contacto', description: 'Información de contacto para correcciones, fuentes y privacidad.', body: [['Método de contacto', 'Para correcciones, enlaces rotos, privacidad o asuntos de fuentes, abra un issue público en el repositorio del proyecto.'], ['Repositorio', 'GitHub: https://github.com/NASANASANASA/us-ufo-archive'], ['Qué incluir', 'Incluya la URL de la página, el título del registro, la fuente original si corresponde y una explicación breve del problema.']]},
    'zh-Hans': {title: '联系方式', description: '用于纠错、来源问题和隐私问题的联系方式。', body: [['联系渠道', '如需提交纠错、失效链接、隐私问题或来源问题，请在项目 GitHub 仓库创建公开 issue。'], ['项目仓库', 'GitHub: https://github.com/NASANASANASA/us-ufo-archive'], ['建议提供的信息', '请提供页面 URL、档案标题、相关原始来源链接，以及对问题的简明说明。']]},
    'zh-Hant': {title: '聯絡方式', description: '用於訂正、來源問題和隱私問題的聯絡方式。', body: [['聯絡渠道', '如需提交訂正、失效連結、隱私問題或來源問題，請在專案 GitHub 倉庫建立公開 issue。'], ['專案倉庫', 'GitHub: https://github.com/NASANASANASA/us-ufo-archive'], ['建議提供的資訊', '請提供頁面 URL、檔案標題、相關原始來源連結，以及對問題的簡明說明。']]}
  },
  disclaimer: {
    en: {title: 'Disclaimer', description: 'Disclaimer for the unofficial UAP Public Archive mirror.', body: [['No Government Affiliation', 'This site is not an official U.S. government website and is not affiliated with, endorsed by, or operated by any U.S. government agency.'], ['Informational Use', 'The archive is provided for informational, research, and reference purposes. It does not make analytical judgments, investigative conclusions, or factual determinations about the nature of any reported UAP event.'], ['Source Priority', 'All records should be verified against the original official source. If site text, translation, formatting, or metadata differs from the official source, the official English source controls.']]},
    ja: {title: '免責事項', description: '非公式UAP公開アーカイブミラーの免責事項。', body: [['政府との関係なし', 'このサイトは米国政府の公式サイトではなく、米国政府機関による運営、承認、提携を受けていません。'], ['情報提供目的', 'このアーカイブは情報提供、調査、参照目的で提供されます。報告されたUAP事象の性質について分析判断、調査結論、事実認定を行うものではありません。'], ['原典優先', 'すべての記録は公式原典で確認してください。翻訳、表示、メタデータに差異がある場合は英語の公式原文を優先します。']]},
    es: {title: 'Aviso legal', description: 'Aviso legal del espejo no oficial del Archivo público UAP.', body: [['Sin afiliación gubernamental', 'Este sitio no es un sitio oficial del Gobierno de Estados Unidos y no está afiliado, respaldado ni operado por ninguna agencia gubernamental estadounidense.'], ['Uso informativo', 'El archivo se ofrece con fines informativos, de investigación y referencia. No realiza juicios analíticos, conclusiones investigativas ni determinaciones fácticas sobre la naturaleza de eventos UAP reportados.'], ['Prioridad de la fuente', 'Todos los registros deben verificarse con la fuente oficial original. Si hay diferencias de texto, traducción, formato o metadatos, prevalece la fuente oficial en inglés.']]},
    'zh-Hans': {title: '免责声明', description: 'UAP 公开档案非官方镜像网站的免责声明。', body: [['非政府隶属', '本站不是美国政府官方网站，也不隶属于、代表或受任何美国政府机构运营或认可。'], ['信息用途', '本站档案仅供信息、研究和参考使用。本站不对任何被报告为 UAP 的事件性质作分析判断、调查结论或事实认定。'], ['来源优先', '所有记录均应以官方原始来源进行核验。如本站文字、翻译、格式或元数据与官方来源存在差异，以英文官方来源为准。']]},
    'zh-Hant': {title: '免責聲明', description: 'UAP 公開檔案非官方鏡像網站的免責聲明。', body: [['非政府隸屬', '本站不是美國政府官方網站，也不隸屬於、代表或受任何美國政府機構營運或認可。'], ['資訊用途', '本站檔案僅供資訊、研究和參考使用。本站不對任何被報告為 UAP 的事件性質作分析判斷、調查結論或事實認定。'], ['來源優先', '所有記錄均應以官方原始來源進行核驗。如本站文字、翻譯、格式或元資料與官方來源存在差異，以英文官方來源為準。']]}
  }
};

const agencyNames = {
  en: {
    'Department of War': 'Department of War',
    'Department of State': 'Department of State',
    'Department of Energy': 'Department of Energy',
    'Central Intelligence Agency': 'Central Intelligence Agency',
    'Executive Office of the President': 'Executive Office of the President',
    'Office of the Director of National Intelligence': 'Office of the Director of National Intelligence',
    'Intelligence Community Agency': 'Intelligence Community Agency',
    'U.S. Government': 'U.S. Government'
  },
  ja: {
    'Department of War': '戦争省',
    'Department of State': '国務省',
    'Department of Energy': 'エネルギー省',
    'Central Intelligence Agency': '中央情報局',
    'Executive Office of the President': '大統領府',
    'Office of the Director of National Intelligence': '国家情報長官室',
    'Intelligence Community Agency': '情報コミュニティ機関',
    'U.S. Government': '米国政府'
  },
  es: {
    'Department of War': 'Departamento de Guerra',
    'Department of State': 'Departamento de Estado',
    'Department of Energy': 'Departamento de Energía',
    'Central Intelligence Agency': 'Agencia Central de Inteligencia',
    'Executive Office of the President': 'Oficina Ejecutiva del Presidente',
    'Office of the Director of National Intelligence': 'Oficina del Director de Inteligencia Nacional',
    'Intelligence Community Agency': 'Agencia de la Comunidad de Inteligencia',
    'U.S. Government': 'Gobierno de Estados Unidos'
  },
  pt: {
    'Department of War': 'Departamento de Guerra',
    'Department of State': 'Departamento de Estado',
    'Department of Energy': 'Departamento de Energia',
    'Central Intelligence Agency': 'Agência Central de Inteligência',
    'Executive Office of the President': 'Gabinete Executivo do Presidente',
    'Office of the Director of National Intelligence': 'Gabinete do Diretor de Inteligência Nacional',
    'Intelligence Community Agency': 'Agência da Comunidade de Inteligência',
    'U.S. Government': 'Governo dos EUA'
  },
  ru: {
    'Department of War': 'Военное министерство',
    'Department of State': 'Государственный департамент',
    'Department of Energy': 'Министерство энергетики',
    'Central Intelligence Agency': 'Центральное разведывательное управление',
    'Executive Office of the President': 'Исполнительное управление президента',
    'Office of the Director of National Intelligence': 'Офис директора национальной разведки',
    'Intelligence Community Agency': 'Ведомство разведывательного сообщества',
    'U.S. Government': 'Правительство США'
  },
  fr: {
    'Department of War': 'Département de la Guerre',
    'Department of State': 'Département d’État',
    'Department of Energy': 'Département de l’Énergie',
    'Central Intelligence Agency': 'Agence centrale de renseignement',
    'Executive Office of the President': 'Bureau exécutif du président',
    'Office of the Director of National Intelligence': 'Bureau du directeur du renseignement national',
    'Intelligence Community Agency': 'Agence de la communauté du renseignement',
    'U.S. Government': 'Gouvernement des États-Unis'
  },
  de: {
    'Department of War': 'Kriegsministerium',
    'Department of State': 'Außenministerium',
    'Department of Energy': 'Energieministerium',
    'Central Intelligence Agency': 'Central Intelligence Agency',
    'Executive Office of the President': 'Exekutivbüro des Präsidenten',
    'Office of the Director of National Intelligence': 'Büro des Direktors der nationalen Nachrichtendienste',
    'Intelligence Community Agency': 'Behörde der Nachrichtendienstgemeinschaft',
    'U.S. Government': 'US-Regierung'
  },
  ko: {
    'Department of War': '전쟁부',
    'Department of State': '국무부',
    'Department of Energy': '에너지부',
    'Central Intelligence Agency': '중앙정보국',
    'Executive Office of the President': '대통령실',
    'Office of the Director of National Intelligence': '국가정보국장실',
    'Intelligence Community Agency': '정보공동체 기관',
    'U.S. Government': '미국 정부'
  },
  ar: {
    'Department of War': 'وزارة الحرب',
    'Department of State': 'وزارة الخارجية',
    'Department of Energy': 'وزارة الطاقة',
    'Central Intelligence Agency': 'وكالة الاستخبارات المركزية',
    'Executive Office of the President': 'المكتب التنفيذي للرئيس',
    'Office of the Director of National Intelligence': 'مكتب مدير الاستخبارات الوطنية',
    'Intelligence Community Agency': 'وكالة مجتمع الاستخبارات',
    'U.S. Government': 'الحكومة الأمريكية'
  },
  'zh-Hans': {
    'Department of War': '战争部',
    'Department of State': '国务院',
    'Department of Energy': '能源部',
    'Central Intelligence Agency': '中央情报局',
    'Executive Office of the President': '总统办公室',
    'Office of the Director of National Intelligence': '国家情报总监办公室',
    'Intelligence Community Agency': '情报界机构',
    'U.S. Government': '美国政府'
  },
  'zh-Hant': {
    'Department of War': '戰爭部',
    'Department of State': '國務院',
    'Department of Energy': '能源部',
    'Central Intelligence Agency': '中央情報局',
    'Executive Office of the President': '總統辦公室',
    'Office of the Director of National Intelligence': '國家情報總監辦公室',
    'Intelligence Community Agency': '情報界機構',
    'U.S. Government': '美國政府'
  }
};

for (const [lang, label] of Object.entries({"zh-Hans": "地方执法机构", "zh-Hant": "地方執法機關", "en": "Local Law Enforcement", "ja": "地方の法執行機関", "es": "Autoridades policiales locales", "pt": "Autoridades policiais locais", "ru": "Местные правоохранительные органы", "fr": "Services de police locaux", "de": "Örtliche Strafverfolgungsbehörden", "ko": "지역 법 집행 기관", "ar": "جهات إنفاذ القانون المحلية"})) agencyNames[lang]['Local Law Enforcement'] = label;

for (const [lang, locale] of Object.entries(extraLocales)) {
  text[lang] = locale.build.text;
  seoText[lang] = locale.build.seo;
  agencyNames[lang] = locale.build.agencies;
  for (const [slugName, page] of Object.entries(locale.build.legal)) legalPages[slugName][lang] = page;
}

for (const [name, label] of [['Federal Aviation Administration', 'agency_faa'], ['National Archives and Records Administration', 'agency_nara']]) {
  for (const lang of generatedDirs) agencyNames[lang][name] = interfaceText[label][langMenuCodes[lang]];
}

function langTitle(doc, lang) {
  if (lang !== 'en') return doc.i18n?.[lang]?.titleZh || doc.id;
  return doc.id;
}

function langLocation(doc, lang) {
  if (lang === 'zh-Hans') return doc.i18n?.[lang]?.locZh || doc.incidentLocation || '未标示';
  if (lang === 'zh-Hant') return doc.i18n?.[lang]?.locZh || doc.incidentLocation || '未標示';
  if (lang !== 'en') return doc.i18n?.[lang]?.locZh || doc.incidentLocation || 'N/A';
  return doc.incidentLocation || 'N/A';
}

function langDescription(doc, lang) {
  if (lang !== 'en') return doc.i18n?.[lang]?.descZh || doc.description;
  return doc.description;
}

function agencyLabel(value, lang) {
  return agencyNames[lang]?.[value] || agencyNames.en[value] || value;
}

function releaseLabel(value, lang) {
  const n = clean(value).match(/(\d{2})$/)?.[1] || clean(value);
  if (lang === 'zh-Hans') return `第${Number(n)}批`;
  if (lang === 'zh-Hant') return `第${Number(n)}批`;
  if (lang === 'pl') return `Publikacja ${n}`;
  if (lang === 'nl') return `Publicatie ${n}`;
  if (lang === 'ja') return `第${Number(n)}回公開`;
  if (lang === 'es') return `Publicación ${n}`;
  if (lang === 'pt') return `Lote ${n}`;
  if (lang === 'ru') return `Пакет ${n}`;
  if (lang === 'fr') return `Publication ${n}`;
  if (lang === 'de') return `Veröffentlichung ${n}`;
  if (lang === 'ko') return `배치 ${n}`;
  if (lang === 'ar') return `الدفعة ${n}`;
  return `Release ${n}`;
}

function yearOf(doc) {
  return recordFormat.dateYear(doc.incidentDate) || 'undated';
}

function homeSeoTitle(lang) {
  if (extraLocales[lang]) return extraLocales[lang].build.labels.homeSeoTitle;
  if (lang === 'zh-Hans') return 'UAP 档案库｜美国政府 UFO/UAP 公开档案中文镜像';
  if (lang === 'zh-Hant') return 'UAP 檔案庫｜美國政府 UFO/UAP 公開檔案中文鏡像';
  if (lang === 'ja') return 'UAP公開アーカイブ｜米国政府 UFO/UAP 記録ミラー';
  if (lang === 'es') return 'Archivo UAP público | Espejo de registros UFO/UAP del Gobierno de EE. UU.';
  if (lang === 'pt') return 'Arquivo Público UAP | Espelho de registros UFO/UAP do governo dos EUA';
  if (lang === 'fr') return 'Archive publique UAP | Miroir des archives UFO/UAP du gouvernement des États-Unis';
  if (lang === 'de') return 'Öffentliches UAP-Archiv | Spiegel der UFO/UAP-Unterlagen der US-Regierung';
  if (lang === 'ru') return 'Публичный архив UAP | Зеркало материалов UFO/UAP правительства США';
  if (lang === 'ko') return 'UAP 공개 아카이브 | 미국 정부 UFO/UAP 기록 미러';
  if (lang === 'ar') return 'أرشيف UAP العام | مرآة سجلات UFO/UAP للحكومة الأمريكية';
  return 'UAP Public Archive | U.S. Government UFO/UAP Records Mirror';
}

function metaDescription(doc, lang) {
  const pathName = `/${lang}/records/${doc.slug}/`;
  if (indexingPilot.has(pathName) || (assetCode(doc.id) === 'CIAUAPD027' && ciaChineseText.languages[lang])) {
    const limit = lang.startsWith('zh-') ? 140 : ['ja','ko'].includes(lang) ? 160 : 240;
    const excerpt = searchContent.sourceDescription(clean(doc.id).split(',')[0], langDescription(doc, lang), limit);
    if (excerpt) return excerpt;
  }
  const l = text[lang];
  const title = langTitle(doc, lang);
  const location = langLocation(doc, lang);
  const type = `.${clean(doc.type) || 'PDF'}`;
  const agency = agencyLabel(doc.agency, lang);
  const date = recordFormat.formatDate(doc.detailDate?.value || doc.incidentDate || 'N/A', lang);
  const dateLabel = recordDateLabel(doc, lang);
  if (lang === 'pl') return `Publiczny materiał UFO/UAP rządu USA: ${title}. Typ: ${type}. Instytucja: ${agency}. ${dateLabel}: ${date}. Miejsce: ${location}. Zawiera oficjalne źródło, podgląd multimediów i powiązane materiały.`;
  if (lang === 'nl') return `Openbaar UFO/UAP-archief van de Amerikaanse overheid: ${title}. Type: ${type}. Instantie: ${agency}. ${dateLabel}: ${date}. Locatie: ${location}. Met officiële bron, mediavoorbeeld en gerelateerde archiefstukken.`;
  if (lang === 'zh-Hans') return `美国政府 UFO/UAP 公开档案：${title}。类型：${type}。发布机构：${agency}。${dateLabel}：${date}。事件地点：${location}。页面保留官方来源链接、媒体预览和相关档案。`;
  if (lang === 'zh-Hant') return `美國政府 UFO/UAP 公開檔案：${title}。類型：${type}。發布機構：${agency}。${dateLabel}：${date}。事件地點：${location}。頁面保留官方來源連結、媒體預覽和相關檔案。`;
  if (lang === 'ja') return `米国政府UFO/UAP公開アーカイブ記録：${title}。種類：${type}。公開機関：${agency}。${dateLabel}：${date}。場所：${location}。公式ソース、メディア、関連記録を掲載。`;
  if (lang === 'es') return `Registro público UFO/UAP del Gobierno de EE. UU.: ${title}. Tipo: ${type}. Agencia: ${agency}. Fecha: ${date}. Lugar: ${location}. Incluye fuente oficial, vista multimedia y registros relacionados.`;
  if (lang === 'pt') return `Registro público UFO/UAP do governo dos EUA: ${title}. Tipo: ${type}. Agência: ${agency}. Data: ${date}. Local: ${location}. Inclui fonte oficial, mídia e registros relacionados.`;
  if (lang === 'fr') return `Archive publique UFO/UAP du gouvernement des États-Unis : ${title}. Type : ${type}. Agence : ${agency}. Date : ${date}. Lieu : ${location}. Source officielle, média et archives liées.`;
  if (lang === 'de') return `Öffentliche UFO/UAP-Unterlage der US-Regierung: ${title}. Typ: ${type}. Behörde: ${agency}. Datum: ${date}. Ort: ${location}. Mit offizieller Quelle, Medienansicht und verwandten Einträgen.`;
  if (lang === 'ru') return `Публичная запись UFO/UAP правительства США: ${title}. Тип: ${type}. Ведомство: ${agency}. Дата: ${date}. Место: ${location}. Есть официальный источник, медиа и связанные записи.`;
  if (lang === 'ko') return `미국 정부 UFO/UAP 공개 기록: ${title}. 유형: ${type}. 기관: ${agency}. 날짜: ${date}. 위치: ${location}. 공식 출처, 미디어 보기, 관련 기록 포함.`;
  if (lang === 'ar') return `سجل UFO/UAP عام من الحكومة الأمريكية: ${title}. النوع: ${type}. الجهة: ${agency}. التاريخ: ${date}. الموقع: ${location}. يتضمن المصدر الرسمي والوسائط والسجلات المرتبطة.`;
  return `U.S. government UFO/UAP public archive record: ${title}. Type: ${type}. Agency: ${agency}. ${dateLabel}: ${date}. Location: ${location}. Includes official source link, media preview, and related records.`;
}

function structuredSummary(doc, lang) {
  const agency = agencyLabel(doc.agency, lang);
  const release = releaseLabel(doc.release, lang);
  const location = langLocation(doc, lang);
  const date = recordFormat.formatDate(doc.detailDate?.value || doc.incidentDate || 'N/A', lang);
  const dateLabel = recordDateLabel(doc, lang);
  const type = doc.type || 'PDF';
  if (lang === 'pl') return `Materiał dotyczący UAP w formacie ${type}. Instytucja publikująca: ${agency}. ${release}. ${dateLabel}: ${date}. Miejsce zdarzenia: ${location}. Strona zawiera odnośnik do oficjalnego źródła, przetłumaczony opis i najważniejsze metadane.`;
  if (lang === 'nl') return `Dit archiefstuk is een UAP-gerelateerd bestand van het type ${type}, gepubliceerd door ${agency} in ${release}. ${dateLabel}: ${date}. Locatie: ${location}. Deze pagina bevat de officiële bronlink, de vertaalde beschrijving en de belangrijkste metadata.`;
  if (lang === 'ja') {
    return `この記録は、${agency}が${release}で公開した${type}形式のUAP関連資料です。${dateLabel}は${date}、事件場所は${location}として記録されています。ページには公式記録へのリンク、原文説明、主要メタデータを掲載しています。`;
  }
  if (lang === 'es') {
    return `Este registro es un material relacionado con UAP en formato ${type}, publicado por ${agency} en ${release}. ${dateLabel}: ${date} y el lugar como ${location}. La página conserva el enlace a la fuente oficial, la descripción original y los metadatos principales.`;
  }
  if (lang === 'en') {
    return `This record is a ${type} UAP-related asset released by ${agency} in ${release}. The ${dateLabel.toLowerCase()} is listed as ${date}, and the incident location is listed as ${location}. This page preserves the official source link, original description, and structured metadata.`;
  }
  if (lang === 'pt') return `Este registro é um arquivo relacionado a UAP em formato ${type}. Órgão responsável: ${agency}. ${release}. ${dateLabel}: ${date}. Local do incidente: ${location}. A página contém o link para a fonte oficial, a descrição traduzida e os principais metadados.`;
  if (lang === 'fr') return `Cette fiche présente un fichier relatif aux UAP au format ${type}. Organisme responsable : ${agency}. ${release}. ${dateLabel} : ${date}. Lieu de l’incident : ${location}. Elle contient le lien vers la source officielle, la description traduite et les principales métadonnées.`;
  if (lang === 'de') return `Dieser Eintrag enthält eine UAP-bezogene Datei im Format ${type}. Veröffentlichende Stelle: ${agency}. ${release}. ${dateLabel}: ${date}. Ereignisort: ${location}. Die Seite enthält den Link zur offiziellen Quelle, die übersetzte Beschreibung und die wichtigsten Metadaten.`;
  if (lang === 'ru') return `Это материал об UAP в формате ${type}. Организация: ${agency}. ${release}. ${dateLabel}: ${date}. Место события: ${location}. На странице представлены ссылка на официальный источник, перевод описания и основные метаданные.`;
  if (lang === 'ko') return `이 기록은 ${agency}에서 ${release}에 공개한 ${type} 형식의 UAP 관련 자료입니다. ${dateLabel}: ${date}. 사건 장소: ${location}. 이 페이지에는 공식 출처 링크, 번역된 설명 및 주요 메타데이터가 포함되어 있습니다.`;
  if (lang === 'ar') return `هذه مادة متعلقة بظواهر UAP بصيغة ${type}، نشرتها ${agency} ضمن ${release}. ${dateLabel}: ${date}. موقع الحادثة: ${location}. تتضمن الصفحة رابط المصدر الرسمي والوصف المترجم والبيانات الوصفية الأساسية.`;
  if (lang === 'zh-Hant') {
    return `${agency}在${release}公開的 ${type} 類型 UAP 相關檔案。${dateLabel}：${date}；事件地點：${location}。本頁保留官方來源連結、翻譯說明與主要元資料。`;
  }
  if (lang === 'zh-Hans') return `${agency}在${release}公开的 ${type} 类型 UAP 相关档案。${dateLabel}：${date}；事件地点：${location}。本页保留官方来源链接、翻译说明与主要元数据。`;
  throw new Error(`Missing structured summary translation: ${lang}`);
}

function seoRecordTitle(doc, lang, title) {
  if (lang === 'pl') return `${title} | Materiał ${clean(doc.type) || 'PDF'} UFO/UAP rządu USA`;
  if (lang === 'nl') return `${title} | ${clean(doc.type) || 'PDF'} UFO/UAP-archiefstuk van de Amerikaanse overheid`;
  const type = clean(doc.type) || 'PDF';
  if (lang === 'zh-Hans') return `${title} | 美国政府 ${type} UAP/UFO 档案`;
  if (lang === 'zh-Hant') return `${title} | 美國政府 ${type} UAP/UFO 檔案`;
  if (lang === 'ja') return `${title} | 米国政府 ${type} UFO/UAP記録`;
  if (lang === 'es') return `${title} | Registro ${type} UFO/UAP del Gobierno de EE. UU.`;
  if (lang === 'pt') return `${title} | Registro ${type} UFO/UAP do governo dos EUA`;
  if (lang === 'fr') return `${title} | Archive ${type} UFO/UAP du gouvernement des États-Unis`;
  if (lang === 'de') return `${title} | ${type} UFO/UAP-Unterlage der US-Regierung`;
  if (lang === 'ru') return `${title} | ${type} материал UFO/UAP правительства США`;
  if (lang === 'ko') return `${title} | 미국 정부 ${type} UFO/UAP 기록`;
  if (lang === 'ar') return `${title} | سجل ${type} UFO/UAP للحكومة الأمريكية`;
  return `${title} | U.S. Government ${type} UFO/UAP Record`;
}

function mediaDetailsText(doc, lang) {
  const s = seoText[lang] || seoText.en;
  const details = [
    s.mediaDetailsIntro,
    `${text[lang].agency}: ${agencyLabel(doc.agency, lang)}.`,
    `${text[lang].release}: ${releaseLabel(doc.release, lang)}.`,
    `${recordDateLabel(doc, lang)}: ${recordFormat.formatDate(doc.detailDate?.value || doc.incidentDate || 'N/A', lang)}.`,
    `${text[lang].location}: ${langLocation(doc, lang)}.`,
    `${text[lang].type}: .${doc.type}.`
  ];
  return details.join(' ');
}

function rel(fromLang, target) {
  const fromDepth = fromLang.split('/').filter(Boolean).length;
  return '../'.repeat(fromDepth) + target;
}

function absoluteSitePath(pathName) {
  if (/^https?:\/\//i.test(pathName)) return pathName;
  return `${siteUrl}${pathName}`;
}

function isoDate(value) {
  const raw = clean(value);
  if (!raw || /^N\/A$/i.test(raw)) return '';
  const yearOnly = raw.match(/^(19|20)\d{2}$/)?.[0];
  if (yearOnly) return yearOnly;
  const mdY = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);
  if (mdY) {
    const year = mdY[3].length === 2 ? `20${mdY[3]}` : mdY[3];
    return `${year}-${mdY[1].padStart(2, '0')}-${mdY[2].padStart(2, '0')}`;
  }
  const year = raw.match(/(19|20)\d{2}/)?.[0];
  return year || '';
}

function breadcrumbSchema(lang, items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteSitePath(item.path)
    }))
  };
}

function collectionSchema(lang, title, description, canonicalPath, docs = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    inLanguage: text[lang].lang,
    url: absoluteSitePath(canonicalPath),
    about: 'Unidentified Anomalous Phenomena',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: docs.length,
      itemListElement: docs.slice(0, 50).map((doc, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: absoluteSitePath(`/${lang}/records/${doc.slug}/`),
        name: langTitle(doc, lang)
      }))
    }
  };
}

function mediaUrls(doc) {
  const image = urls(doc.imageUrl)[0] || (doc.type === 'VID' ? doc.videoMetadata?.thumbnailUrl : '') || '';
  const r2Image = doc.r2ImageUrl || '';
  const video = urls(doc.videoUrl || '')[0] || '';
  const youtube = doc.youtubeUrl || '';
  const download = currentRecordDownloadUrl(doc, {image, r2Image, localImage: r2Image, video});
  return {image, r2Image, video, youtube, download};
}

function recordSchemas(doc, lang, title, description, canonicalPath) {
  const m = mediaUrls(doc);
  const base = {
    '@context': 'https://schema.org',
    '@type': 'DigitalDocument',
    name: title,
    description,
    inLanguage: text[lang].lang,
    url: absoluteSitePath(canonicalPath),
    isBasedOn: staticOfficialRecordPage(doc),
    datePublished: isoDate(doc.releaseDate) || doc.releaseDate,
    about: 'Unidentified Anomalous Phenomena',
    publisher: {'@type': 'Organization', name: agencyLabel(doc.agency, lang)}
  };
  const schemas = [base, breadcrumbSchema(lang, [
    {name: text[lang].home, path: `/${lang}/`},
    {name: title, path: canonicalPath}
  ])];
  if (doc.type === 'VID' && (m.video || m.youtube)) {
    const videoSchema = {
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: title,
      description,
      inLanguage: text[lang].lang,
      uploadDate: doc.videoMetadata.uploadDate || isoDate(doc.releaseDate),
      mainEntityOfPage: absoluteSitePath(canonicalPath),
      duration: videoDurations[doc.dvidsId || doc.detailDate?.dvidsId]?.duration ? `PT${videoDurations[doc.dvidsId || doc.detailDate?.dvidsId].duration}S` : undefined,
      contentUrl: m.video || undefined,
      embedUrl: m.youtube || undefined,
      thumbnailUrl: m.r2Image || m.image ? absoluteSitePath(m.r2Image || m.image) : undefined,
      publisher: {'@type': 'Organization', name: agencyLabel(doc.agency, lang)}
    };
    schemas.push(Object.fromEntries(Object.entries(videoSchema).filter(([, value]) => value !== undefined && value !== '')));
  } else if (doc.type === 'AUD' && m.video) {
    schemas.push({...base, '@type': 'AudioObject', contentUrl: m.video});
  } else if (m.r2Image || m.image) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'ImageObject',
      name: title,
      description,
      inLanguage: text[lang].lang,
      contentUrl: m.r2Image || m.image,
      thumbnailUrl: m.r2Image || m.image,
      publisher: {'@type': 'Organization', name: agencyLabel(doc.agency, lang)}
    });
  }
  return schemas;
}

function homeSeoLinks(lang, prefix = '') {
  const alternates = generatedDirs.map(code => `<link rel="alternate" hreflang="${code}" href="${siteUrl}/${code}/">`).join('\n  ');
  const organization = organizationSchema(lang);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: text[lang].home,
    description: (seoText[lang] || seoText.en).homeDescription,
    inLanguage: text[lang].lang,
    url: `${siteUrl}/${lang}/`,
    publisher: {'@id': `${siteUrl}/#organization`},
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/${lang}/?q={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  };
  const faqSchema = homeFaqSchema(lang);
  return `${iconLinks(prefix)}
  <link rel="canonical" href="${siteUrl}/${lang}/">
  ${alternates}
  <link rel="alternate" hreflang="x-default" href="${siteUrl}/en/">
  <script type="application/ld+json">${JSON.stringify(organization)}</script>
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
  <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>`;
}

function iconLinks(prefix) {
  return `<link rel="icon" type="image/png" sizes="48x48" href="${prefix}favicon.png?v=${assetVersion}">
  <link rel="icon" type="image/png" sizes="192x192" href="${prefix}assets/icons/icon-192.png?v=${assetVersion}">
  <link rel="apple-touch-icon" sizes="180x180" href="${prefix}assets/icons/apple-touch-icon.png?v=${assetVersion}">
  <link rel="manifest" href="${prefix}site.webmanifest">
  <meta name="theme-color" content="#05090c">`;
}

function organizationSchema(lang = 'en') {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: text[lang]?.home || text.en.home,
    url: siteUrl,
    logo: {
      '@type': 'ImageObject',
      url: siteLogoUrl,
      width: 512,
      height: 512
    }
  };
}

function homeFaqSchema(lang = 'en') {
  const entries = ({
    pl: [
      ['Czym jest Publiczne archiwum UAP?', 'To nieoficjalna wielojęzyczna kopia i indeks publicznych materiałów UFO/UAP rządu USA.'],
      ['Jak wyszukiwać materiały UAP?', 'Użyj wyszukiwarki i filtrów według publikacji, instytucji, dekady, miejsca oraz typu pliku.'],
      ['Czy to oficjalna strona?', 'Ta strona jest nieoficjalna. Materiały pochodzą z publicznych publikacji rządowych. Rozstrzygające jest oficjalne źródło w języku angielskim.']
    ],
    nl: [
      ['Wat is het openbare UAP-archief?', 'Dit is een onofficiële meertalige spiegel en zoekindex van openbare UFO/UAP-archiefstukken van de Amerikaanse overheid.'],
      ['Hoe zoek ik UAP-archiefstukken?', 'Gebruik de zoekbalk en filters voor publicatie, instantie, decennium, locatie en bestandstype.'],
      ['Is dit een officiële website?', 'Deze website is onofficieel. De archiefstukken zijn gebaseerd op openbare overheidspublicaties. De officiële Engelse bron is leidend.']
    ],
    en: [
      ['What is UAP Public Archive?', 'UAP Public Archive is an unofficial multilingual mirror and research index for public U.S. government UFO/UAP records, including videos, images, PDF documents, release batches, agencies, dates, locations, related records, and official source links.'],
      ['How can I search UAP records?', 'Use the archive search and filters by release batch, agency, decade, location, and file type to find UAP videos, PDF records, image records, and official source pages.'],
      ['Are these official U.S. government UAP records?', 'This site is not official, but record text, files, images, videos, and source links are based on public U.S. government releases. The official English source pages remain the authority.']
    ],
    es: [
      ['¿Qué es UAP Public Archive?', 'UAP Public Archive es un espejo e índice multilingüe no oficial de registros públicos UFO/UAP del Gobierno de EE. UU., con videos, imágenes, PDF, publicaciones, agencias, fechas, lugares y enlaces oficiales.'],
      ['¿Cómo puedo buscar registros UAP?', 'Use la búsqueda y los filtros por publicación, agencia, década, lugar y tipo de archivo para encontrar videos UAP, PDF, imágenes y fuentes oficiales.'],
      ['¿Son registros oficiales del Gobierno de EE. UU.?', 'El sitio no es oficial, pero el texto, archivos, imágenes, videos y enlaces se basan en publicaciones públicas del Gobierno de EE. UU. La fuente oficial en inglés prevalece.']
    ],
    pt: [
      ['O que é o UAP Public Archive?', 'O UAP Public Archive é um espelho e índice multilíngue não oficial de registros públicos UFO/UAP do governo dos EUA, incluindo vídeos, imagens, PDFs, publicações, agências, datas, locais e links oficiais.'],
      ['Como pesquisar registros UAP?', 'Use a busca e os filtros por publicação, agência, década, local e tipo de arquivo para encontrar vídeos UAP, PDFs, imagens e fontes oficiais.'],
      ['Estes são registros oficiais do governo dos EUA?', 'O site não é oficial, mas textos, arquivos, imagens, vídeos e links se baseiam em publicações públicas do governo dos EUA. A fonte oficial em inglês prevalece.']
    ],
    fr: [
      ['Qu’est-ce que UAP Public Archive ?', 'UAP Public Archive est un miroir et index multilingue non officiel des archives publiques UFO/UAP du gouvernement des États-Unis, avec vidéos, images, PDF, publications, agences, dates, lieux et liens officiels.'],
      ['Comment rechercher des archives UAP ?', 'Utilisez la recherche et les filtres par publication, agence, décennie, lieu et type de fichier pour trouver vidéos UAP, PDF, images et sources officielles.'],
      ['Ces archives sont-elles officielles ?', 'Le site n’est pas officiel, mais les textes, fichiers, images, vidéos et liens reposent sur des publications publiques du gouvernement des États-Unis. La source officielle anglaise fait foi.']
    ],
    de: [
      ['Was ist UAP Public Archive?', 'UAP Public Archive ist ein inoffizieller mehrsprachiger Spiegel und Suchindex für öffentliche UFO/UAP-Unterlagen der US-Regierung mit Videos, Bildern, PDFs, Veröffentlichungen, Behörden, Daten, Orten und Quellenlinks.'],
      ['Wie suche ich UAP-Unterlagen?', 'Nutzen Sie Suche und Filter nach Veröffentlichung, Behörde, Jahrzehnt, Ort und Dateityp, um UAP-Videos, PDFs, Bilder und offizielle Quellen zu finden.'],
      ['Sind dies offizielle US-Regierungsunterlagen?', 'Die Website ist nicht offiziell, aber Texte, Dateien, Bilder, Videos und Links basieren auf öffentlichen US-Regierungsveröffentlichungen. Die offizielle englische Quelle ist maßgeblich.']
    ],
    ru: [
      ['Что такое UAP Public Archive?', 'UAP Public Archive — неофициальное многоязычное зеркало и поисковый индекс публичных материалов правительства США по UFO/UAP, включая видео, изображения, PDF, выпуски, ведомства, даты, места и официальные ссылки.'],
      ['Как искать материалы UAP?', 'Используйте поиск и фильтры по выпуску, ведомству, десятилетию, месту и типу файла, чтобы найти видео UAP, PDF, изображения и официальные источники.'],
      ['Это официальные материалы правительства США?', 'Сайт не является официальным, но тексты, файлы, изображения, видео и ссылки основаны на публичных публикациях правительства США. Официальный английский источник имеет приоритет.']
    ],
    ar: [
      ['ما هو UAP Public Archive؟', 'UAP Public Archive هو مرآة وفهرس بحث متعدد اللغات غير رسمي لسجلات UFO/UAP العامة الصادرة عن حكومة الولايات المتحدة، بما في ذلك الفيديو والصور وملفات PDF والإصدارات والجهات والتواريخ والمواقع والروابط الرسمية.'],
      ['كيف أبحث في سجلات UAP؟', 'استخدم البحث والفلاتر حسب الإصدار والجهة والعقد والموقع ونوع الملف للعثور على فيديوهات UAP وملفات PDF والصور والمصادر الرسمية.'],
      ['هل هذه سجلات رسمية؟', 'الموقع غير رسمي، لكن النصوص والملفات والصور والفيديوهات والروابط تستند إلى إصدارات عامة من حكومة الولايات المتحدة. المصدر الرسمي باللغة الإنجليزية هو المرجع.']
    ],
    ja: [
      ['UAP公開アーカイブとは何ですか？', 'UAP公開アーカイブは、米国政府が公開したUFO/UAP記録を多言語で検索できる非公式ミラー兼研究索引です。動画、画像、PDF、公開回、機関、日付、場所、関連記録、公式リンクを整理しています。'],
      ['UAP記録をどう検索できますか？', '検索欄と、公開回、機関、年代、場所、ファイル種別のフィルターで、UAP動画、PDF記録、画像記録、公式ソースを探せます。'],
      ['これは公式サイトですか？', '本サイトは公式ではありませんが、記録本文、ファイル、画像、動画、リンクは米国政府の公開資料に基づいています。公式英語ページが基準です。']
    ],
    ko: [
      ['UAP Public Archive란 무엇인가요?', 'UAP Public Archive는 미국 정부가 공개한 UFO/UAP 기록을 다국어로 검색할 수 있는 비공식 미러 및 연구 색인입니다. 영상, 이미지, PDF, 공개 회차, 기관, 날짜, 위치, 관련 기록, 공식 링크를 정리합니다.'],
      ['UAP 기록은 어떻게 검색하나요?', '검색과 공개 회차, 기관, 연대, 위치, 파일 유형 필터를 사용해 UAP 영상, PDF 기록, 이미지 기록, 공식 출처를 찾을 수 있습니다.'],
      ['공식 미국 정부 사이트인가요?', '이 사이트는 공식 사이트가 아니지만 기록 텍스트, 파일, 이미지, 영상, 링크는 미국 정부 공개 자료를 기반으로 합니다. 공식 영어 원문이 기준입니다.']
    ],
    'zh-Hans': [
      ['UAP 档案库是什么？', 'UAP 档案库是一个非官方的多语言 UAP 网站，用于检索美国政府 UFO/UAP 公开档案，收录视频、图片、PDF 原始文件、公开批次、机构、日期、地点、相关记录和官方来源链接。'],
      ['怎么搜索 UAP 档案？', '进入档案库后，可以使用搜索框，并按公开批次、机构、年代、地点和文件类型筛选 UAP 视频、PDF 档案、图片档案和官方来源页面。'],
      ['这些是美国政府官方 UAP 档案吗？', '本站不是美国政府官方网站，但档案文字、文件、图片、视频和来源链接均基于美国政府公开发布资料。翻译或整理有差异时，以英文官方来源为准。']
    ],
    'zh-Hant': [
      ['UAP 檔案庫是什麼？', 'UAP 檔案庫是一個非官方的多語言 UAP 網站，用於檢索美國政府 UFO/UAP 公開檔案，收錄影片、圖片、PDF 原始文件、公開批次、機構、日期、地點、相關記錄和官方來源連結。'],
      ['怎麼搜尋 UAP 檔案？', '進入檔案庫後，可以使用搜尋框，並按公開批次、機構、年代、地點和檔案類型篩選 UAP 影片、PDF 檔案、圖片檔案和官方來源頁面。'],
      ['這些是美國政府官方 UAP 檔案嗎？', '本站不是美國政府官方網站，但檔案文字、文件、圖片、影片和來源連結均基於美國政府公開發布資料。翻譯或整理有差異時，以英文官方來源為準。']
    ]
  })[lang] || ({
    en: [
      ['What is UAP Public Archive?', 'UAP Public Archive is an unofficial multilingual mirror and research index for public U.S. government UFO/UAP records.'],
      ['How can I search UAP records?', 'Use the archive search and filters to find UAP videos, PDF records, images, and official source pages.'],
      ['Are these official records?', 'The site is not official, but the records are based on public U.S. government releases.']
    ]
  }).en;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: text[lang].lang,
    mainEntity: entries.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answer
      }
    }))
  };
}

function footerHtml(prefix, lang) {
  const labels = Object.fromEntries(Object.entries(legalPages).map(([slug, pages]) => [slug, (pages[lang] || pages.en).title]));
  return `<footer>
    <div><b>${esc(text[lang].home)}</b><span>${esc(text[lang].notice)}</span></div>
    <nav class="footer-links" aria-label="Site policies">
      <a href="${prefix}${lang}/archive-text/">${esc(text[lang].all)}</a>
      <a href="${prefix}${lang}/about/">${esc(labels.about)}</a>
      <a href="${prefix}${lang}/privacy/">${esc(labels.privacy)}</a>
      <a href="${prefix}${lang}/contact/">${esc(labels.contact)}</a>
      <a href="${prefix}${lang}/disclaimer/">${esc(labels.disclaimer)}</a>
      <a href="https://www.war.gov/UFO/" target="_blank" rel="noopener">SOURCE ↗</a>
    </nav>
  </footer>`;
}

function pageShell({lang, title, description, canonicalPath, body, depth = 0, schema}) {
  const prefix = '../'.repeat(depth);
  const canonical = `${siteUrl}${canonicalPath}`;
  const localPath = canonicalPath.replace(langPathPattern, '/');
  const archiveHref = `${prefix}${lang}/#releases`;
  const downloadsHref = `${prefix}${lang}/downloads/`;
  const aboutHref = `${prefix}${lang}/about/`;
  const resetArchiveReturn = "try{sessionStorage.removeItem('uapArchiveReturnState')}catch(e){}";
  const schemas = [organizationSchema(lang), ...(schema ? (Array.isArray(schema) ? schema : [schema]) : [])];
  const schemaHtml = schemas.map(item => `  <script type="application/ld+json">${JSON.stringify(item)}</script>\n`).join('');
  const langMenu = `<details class="lang-menu">
        <summary>${esc(text[lang].language || 'Language')}</summary>
        <div>
          ${generatedDirs.map(code => `<a data-dir="${esc(code)}" data-lang="${esc(langMenuCodes[code] || code)}" href="${prefix}${code}${localPath}">${esc(text[code].name)}</a>`).join('\n          ')}
        </div>
      </details>`;
  const alternates = generatedDirs.map(code => {
    const pathName = canonicalPath.replace(langPathPattern, `/${code}/`);
    return `<link rel="alternate" hreflang="${code}" href="${siteUrl}${pathName}">`;
  }).join('\n  ');
  return `<!DOCTYPE html>
<html lang="${text[lang].lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script>try{if(localStorage.getItem('uap-view-mode')==='desktop')document.querySelector('meta[name="viewport"]').setAttribute('content','width=1280, initial-scale=1.0')}catch(e){}</script>
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${canonical}">
  ${alternates}
  <link rel="alternate" hreflang="x-default" href="${siteUrl}${canonicalPath.replace(langPathPattern, '/en/')}">
  ${iconLinks(prefix)}
  <link rel="stylesheet" href="${prefix}assets/style.css?v=${assetVersion}">
  ${servicesScript(prefix)}
${schemaHtml}
</head>
<body class="static-page">
  <div class="scanlines" aria-hidden="true"></div>
  <header class="site-header">
    <a class="brand" href="${prefix}${lang}/" onclick="${resetArchiveReturn}"><span class="brand-mark"><i></i><i></i><i></i></span><span><b>${esc(text[lang].home)}</b><small>${esc(brandSubtitleLabel(lang))}</small></span></a>
    <nav>
      <a href="${archiveHref}">${esc(text[lang].archive)}</a>
      <a href="${downloadsHref}">${esc(downloadsLabel(lang))}</a>
      <a href="${aboutHref}">${esc(navAboutLabel(lang))}</a>
      <a class="source-link" href="https://www.war.gov/UFO/" target="_blank" rel="noopener">${esc(navSourceLabel(lang))}</a>
      <button class="view-mode-toggle" type="button" data-view-mode-toggle onclick="uapToggleViewMode(event)">PC</button>
      ${langMenu}
    </nav>
    <button class="menu-button" aria-label="Open menu" onclick="toggleMobile()">☰</button>
  </header>
  <div class="mobile-menu" id="mobileMenu">
    <a href="${archiveHref}" onclick="closeMobile()">${esc(text[lang].archive)}</a>
    <a href="${downloadsHref}" onclick="closeMobile()">${esc(downloadsLabel(lang))}</a>
    <a href="${aboutHref}" onclick="closeMobile()">${esc(navAboutLabel(lang))}</a>
    <a class="source-link" href="https://www.war.gov/UFO/" target="_blank" rel="noopener" onclick="closeMobile()">${esc(navSourceLabel(lang))}</a>
    <button class="view-mode-toggle mobile-view-mode-toggle" type="button" data-view-mode-toggle onclick="uapToggleViewMode(event)">PC</button>
    ${langMenu}
  </div>
  ${body}
  ${footerHtml(prefix, lang)}
  <script src="${prefix}assets/official-video-downloads.js?v=${assetVersion}"></script>
  <script src="${prefix}assets/official-download.js?v=${assetVersion}"></script>
  <script src="${prefix}assets/record-format.js?v=${assetVersion}"></script>
  <script src="${prefix}assets/site.js?v=${assetVersion}"></script>
</body>
</html>
`;
}

function writeFile(file, content) {
  const full = path.join(root, file);
  fs.mkdirSync(path.dirname(full), {recursive: true});
  fs.writeFileSync(full, content);
}

function cardList(docs, lang, recordPrefix = '../records/') {
  const rows = docs.map(doc => `<a class="static-row" href="${recordPrefix}${doc.slug}/">
    <strong>${esc(langTitle(doc, lang))}</strong>
    <span>${esc(agencyLabel(doc.agency, lang))}</span>
    <span>${esc(doc.incidentDate || 'N/A')}</span>
    <span>${esc(langLocation(doc, lang))}</span>
    <em>.${esc(doc.type)}</em>
  </a>`).join('');
  return rows || `<p class="static-muted">No records.</p>`;
}

function indexGroups(docs, lang, kind, labeler) {
  const groups = new Map();
  for (const doc of docs) {
    const raw = labeler.raw(doc);
    const label = labeler.label(doc);
    if (!groups.has(raw)) groups.set(raw, {label, docs: []});
    groups.get(raw).docs.push(doc);
  }
  return [...groups.entries()].sort((a, b) => a[1].label.localeCompare(b[1].label)).map(([raw, group]) =>
    `<a class="static-index-card" href="../${kind}/${slug(raw)}/"><b>${esc(group.label)}</b><span>${group.docs.length} ${esc(text[lang].records)}</span></a>`
  ).join('');
}

function releaseNumber(doc) {
  return clean(doc.release).match(/(\d{2})$/)?.[1] || '';
}

function releaseTopicMeta(lang, n, count) {
  const s = seoText[lang] || seoText.en;
  if (n === '04') {
    return {title: s.release04Title, intro: s.release04Intro, nav: s.browseRelease04};
  }
  if (lang === 'pl') return {title: `Materiały UAP z publikacji ${n}`, intro: `Przeglądaj wszystkie ${count} publiczne materiały UAP z oficjalnej publikacji ${n}, w tym filmy, obrazy, pliki PDF, dane zdarzeń i odnośniki do oficjalnych źródeł.`, nav: `Publikacja ${n}`};
  if (lang === 'nl') return {title: `UAP-archiefstukken van publicatie ${n}`, intro: `Bekijk alle ${count} openbare UAP-archiefstukken uit officiële publicatie ${n}, met video's, afbeeldingen, PDF's, incidentgegevens en officiële bronlinks.`, nav: `Publicatie ${n}`};
  const num = Number(n);
  const zhNum = {1: '一', 2: '二', 3: '三', 4: '四', 5: '五'}[num] || String(num);
  const title = {
    en: `Release ${n} UAP Records`,
    es: `Registros UAP de la publicación ${n}`,
    pt: `Registros UAP da publicação ${n}`,
    fr: `Archives UAP de la publication ${n}`,
    de: `UAP-Unterlagen Veröffentlichung ${n}`,
    ru: `Материалы UAP выпуска ${n}`,
    ar: `سجلات UAP الإصدار ${n}`,
    ja: `第${num}回公開UAP記録`,
    ko: `${num}차 공개 UAP 기록`,
    'zh-Hans': `第${zhNum}批 UAP 公开档案`,
    'zh-Hant': `第${zhNum}批 UAP 公開檔案`
  }[lang] || `Release ${n} UAP Records`;
  const intro = {
    en: `Browse all ${count} public UAP records from the Release ${n} official release, including videos, images, PDFs, incident metadata, and official source links.`,
    es: `Consulta los ${count} registros UAP públicos de la publicación oficial ${n}, con videos, imágenes, PDF, metadatos del incidente y enlaces a la fuente oficial.`,
    pt: `Explore os ${count} registros UAP públicos da publicação oficial ${n}, incluindo vídeos, imagens, PDFs, metadados do incidente e links oficiais.`,
    fr: `Parcourez les ${count} archives UAP publiques de la publication officielle ${n}, avec vidéos, images, PDF, métadonnées et liens officiels.`,
    de: `Durchsuchen Sie alle ${count} öffentlichen UAP-Unterlagen der offiziellen Veröffentlichung ${n} mit Videos, Bildern, PDFs, Metadaten und Quellenlinks.`,
    ru: `Просмотрите все ${count} публичных материалов UAP из официального выпуска ${n}: видео, изображения, PDF, метаданные и официальные ссылки.`,
    ar: `تصفح جميع سجلات UAP العامة البالغ عددها ${count} من الإصدار الرسمي ${n}، بما في ذلك الفيديو والصور وملفات PDF والبيانات وروابط المصدر الرسمي.`,
    ja: `第${num}回公式公開に含まれる${count}件のUAP記録を、動画、画像、PDF、事件メタデータ、公式リンクとともに閲覧できます。`,
    ko: `${num}차 공식 공개의 ${count}개 UAP 기록을 영상, 이미지, PDF, 사건 메타데이터, 공식 출처 링크와 함께 볼 수 있습니다.`,
    'zh-Hans': `浏览第${zhNum}批官方公开的 ${count} 条 UAP 档案，包括视频、图片、PDF、事件元数据和美国官方来源链接。`,
    'zh-Hant': `瀏覽第${zhNum}批官方公開的 ${count} 筆 UAP 檔案，包括影片、圖片、PDF、事件元資料和美國官方來源連結。`
  }[lang] || `Browse all ${count} public UAP records from the Release ${n} official release.`;
  const nav = {
    en: `Release ${n} records`,
    es: `Registros de publicación ${n}`,
    pt: `Registros da publicação ${n}`,
    fr: `Archives publication ${n}`,
    de: `Veröffentlichung ${n}`,
    ru: `Материалы выпуска ${n}`,
    ar: `سجلات الإصدار ${n}`,
    ja: `第${num}回公開記録`,
    ko: `${num}차 공개 기록`,
    'zh-Hans': `第${zhNum}批档案`,
    'zh-Hant': `第${zhNum}批檔案`
  }[lang] || `Release ${n} records`;
  return {title, intro, nav};
}

function topicConfigs(lang, allDocs = []) {
  const s = seoText[lang] || seoText.en;
  const releaseIds = [...new Set(allDocs.map(doc => releaseNumber(doc)).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const releaseTopics = releaseIds.map(n => {
    const count = allDocs.filter(doc => releaseNumber(doc) === n).length;
    const meta = releaseTopicMeta(lang, n, count);
    return {key: `release-${n}`, path: `/${lang}/release/${n}/`, file: `${lang}/release/${n}/index.html`, depth: 3, title: meta.title, intro: meta.intro, nav: meta.nav, filter: doc => releaseNumber(doc) === n};
  });
  return [
    ...releaseTopics,
    {key: 'videos', path: `/${lang}/uap-videos/`, file: `${lang}/uap-videos/index.html`, depth: 2, title: s.videosTitle, intro: s.videosIntro, nav: s.browseVideos, filter: doc => /^(VID|AUD)$/i.test(doc.type)},
    {key: 'pdfs', path: `/${lang}/uap-pdf-records/`, file: `${lang}/uap-pdf-records/index.html`, depth: 2, title: s.pdfsTitle, intro: s.pdfsIntro, nav: s.browsePdfs, filter: doc => /^PDF$/i.test(doc.type)},
    {key: 'images', path: `/${lang}/uap-images/`, file: `${lang}/uap-images/index.html`, depth: 2, title: s.imagesTitle, intro: s.imagesIntro, nav: s.browseImages, filter: doc => /^IMG$/i.test(doc.type)}
  ];
}

function buildTopicPage(allDocs, lang, topic) {
  const docs = allDocs.filter(topic.filter);
  const recordPrefix = topic.depth === 3 ? '../../records/' : '../records/';
  const body = `<main class="static-main">
    <section class="static-hero">
      <p class="system-line"><span></span> UAP TOPIC INDEX</p>
      <h1>${esc(topic.title)}</h1>
      <p>${esc(topic.intro)}</p>
    </section>
    <section class="static-panel static-topic-nav">
      <h2>${esc(text[lang].related)}</h2>
      <div class="static-topic-links">
        ${topicConfigs(lang, allDocs).map(item => `<a href="${topic.depth === 3 ? '../../' : '../'}${item.path.replace(`/${lang}/`, '')}">${esc(item.nav)}</a>`).join('\n        ')}
      </div>
    </section>
    <section class="static-panel">
      <h2>${docs.length} ${esc(text[lang].records)}</h2>
      <div class="static-list">${cardList(docs, lang, recordPrefix)}</div>
    </section>
  </main>`;
  return pageShell({
    lang,
    title: `${topic.title} · ${text[lang].home}`,
    description: topic.intro,
    canonicalPath: topic.path,
    body,
    depth: topic.depth,
    schema: [
      collectionSchema(lang, topic.title, topic.intro, topic.path, docs),
      breadcrumbSchema(lang, [
        {name: text[lang].home, path: `/${lang}/`},
        {name: topic.title, path: topic.path}
      ])
    ]
  });
}

function buildArchivePage(docs, lang, canonicalPath = `/${lang}/archive/`, depth = 2) {
  const l = text[lang];
  const topics = topicConfigs(lang, docs);
  const body = `<main class="static-main">
    <section class="static-hero">
      <p class="system-line"><span></span> STATIC SEO ARCHIVE</p>
      <h1>${esc(l.home)}</h1>
      <p>${esc(l.notice)}</p>
    </section>
    <section class="static-panel">
      <h2>${esc(l.indexes)}</h2>
      <div class="static-index-grid">
        <a class="static-index-card" href="../agencies/"><b>${esc(l.byAgency)}</b><span>${docs.length} ${esc(l.records)}</span></a>
        <a class="static-index-card" href="../years/"><b>${esc(l.byYear)}</b><span>${docs.length} ${esc(l.records)}</span></a>
        <a class="static-index-card" href="../locations/"><b>${esc(l.byLocation)}</b><span>${docs.length} ${esc(l.records)}</span></a>
        <a class="static-index-card" href="../types/"><b>${esc(l.byType)}</b><span>${docs.length} ${esc(l.records)}</span></a>
        ${topics.map(topic => `<a class="static-index-card" href="..${topic.path.replace(`/${lang}`, '')}"><b>${esc(topic.nav)}</b><span>${docs.filter(topic.filter).length} ${esc(l.records)}</span></a>`).join('\n        ')}
      </div>
    </section>
    <section class="static-panel">
      <h2>${esc(l.all)}</h2>
      <div class="static-list">${cardList(docs, lang, '../records/')}</div>
    </section>
  </main>`;
  return pageShell({
    lang,
    title: `${l.home} · ${l.archive}`,
    description: (seoText[lang] || seoText.en).homeDescription,
    canonicalPath,
    body,
    depth,
    schema: [
      collectionSchema(lang, `${l.home} · ${l.archive}`, (seoText[lang] || seoText.en).homeDescription, canonicalPath, docs),
      breadcrumbSchema(lang, [
        {name: l.home, path: `/${lang}/`},
        {name: l.archive, path: canonicalPath}
      ])
    ]
  });
}

function buildDownloadsPage(lang) {
  const copy = downloadsCopy(lang);
  const body = `<main class="static-main">
    <section class="static-hero">
      <p class="system-line"><span></span> RELEASE BUNDLES</p>
      <h1>${esc(copy.title)}</h1>
      <p>${esc(copy.intro)}</p>
    </section>
    ${manualAdSlot('downloads-before-bundles')}
    <section class="release-download-panel" aria-labelledby="release-download-title">
      <h2 id="release-download-title">${esc(copy.title)}</h2>
      <div class="release-download-grid">
        ${releaseDownloadBundles.map(bundle => `<article class="release-download-card">
          <b>${esc(copy.release)} ${esc(bundle.release)}</b>
          <small>${esc(copy.date)}: ${esc(lang === 'pl' ? recordFormat.formatDate(bundle.date, lang) : bundle.date)}</small>
          <div class="release-downloads">
            <a class="download-bundle" href="${esc(documentBundleUrl(bundle))}" data-bundle="${esc(bundleFilename(bundle, 'documents'))}" download="${esc(bundleFilename(bundle, 'documents'))}" title="${esc(bundleFilename(bundle, 'documents'))}" target="_blank" rel="noopener">&gt; ${esc(copy.release)} ${esc(bundle.release)} ${esc(copy.documents)} [${esc(bundle.documentsSize)}]</a>${bundle.videosUrl ? `\n            <a class="download-bundle" href="${esc(bundle.videosUrl)}" data-bundle="${esc(bundleFilename(bundle, 'videos'))}" download="${esc(bundleFilename(bundle, 'videos'))}" title="${esc(bundleFilename(bundle, 'videos'))}" target="_blank" rel="noopener">&gt; ${esc(copy.release)} ${esc(bundle.release)} ${esc(copy.videos)} [${esc(bundle.videosSize)}]</a>` : ''}
          </div>${!bundle.videosUrl ? `\n          <small class="release-no-videos">${esc(noVideosLabel(lang))}</small>` : ''}
        </article>`).join('\n        ')}
      </div>
    </section>
  </main>
  <script src="../../assets/bundle-download.js?v=20261122-release08"></script>`;
  return pageShell({
    lang,
    title: `${copy.title} · ${text[lang].home}`,
    description: copy.intro,
    canonicalPath: `/${lang}/downloads/`,
    body,
    depth: 2,
    schema: breadcrumbSchema(lang, [
      {name: text[lang].home, path: `/${lang}/`},
      {name: copy.title, path: `/${lang}/downloads/`}
    ])
  });
}

function buildLegalPage(lang, slugName) {
  const page = legalPages[slugName][lang] || legalPages[slugName].en;
  const body = `<main class="static-main">
    <section class="static-hero">
      <p class="system-line"><span></span> SITE POLICY</p>
      <h1>${esc(page.title)}</h1>
      <p>${esc(page.description)}</p>
    </section>
    <section class="static-panel legal-panel">
      ${page.body.map(([heading, paragraph]) => `<h2>${esc(heading)}</h2><p>${linkifyText(paragraph)}</p>`).join('\n      ')}
      <p class="static-muted">${lang === 'pl' ? 'Ostatnia aktualizacja: 16 czerwca 2026' : lang === 'nl' ? 'Laatst bijgewerkt: 16 juni 2026' : 'Last updated: June 16, 2026'}</p>
    </section>
  </main>`;
  return pageShell({lang, title: `${page.title} · ${text[lang].home}`, description: page.description, canonicalPath: `/${lang}/${slugName}/`, body, depth: 2});
}

function linkifyText(value) {
  return esc(value).replace(/https:\/\/github\.com\/NASANASANASA\/us-ufo-archive/g, '<a href="https://github.com/NASANASANASA/us-ufo-archive" target="_blank" rel="noopener">https://github.com/NASANASANASA/us-ufo-archive</a>');
}

function showcaseTitleLabel(lang) {
  if (extraLocales[lang]) return extraLocales[lang].build.labels.showcaseTitleLabel;
  return ({
    en: 'Browse Featured Records',
    ja: '注目記録の閲覧',
    es: 'Explorar archivos destacados',
    'zh-Hans': '重点档案浏览',
    'zh-Hant': '重點檔案瀏覽',
    pt: 'Explorar arquivos em destaque',
    ru: 'Просмотр избранных записей',
    fr: 'Parcourir les archives en vedette',
    de: 'Ausgewählte Akten ansehen',
    ko: '주요 기록 둘러보기',
    ar: 'تصفح السجلات البارزة'
  })[lang] || 'Browse Featured Records';
}

function archiveFallbackLabel(lang) {
  return ({en:'If the list loads slowly, browse all records in the text directory',es:'Si la lista tarda en cargar, consulta el archivo en texto',pt:'Se a lista demorar, consulte o arquivo em texto',fr:'Si la liste tarde à charger, consultez les archives en texte',de:'Bei langsamer Anzeige das Textarchiv öffnen',ru:'Если список загружается медленно, откройте текстовый архив',ar:'إذا تأخر تحميل القائمة، افتح الأرشيف النصي',nl:'Open het tekstarchief als de lijst langzaam laadt',pl:'Jeśli lista ładuje się wolno, otwórz archiwum tekstowe',ja:'一覧の読み込みが遅い場合は、テキスト版の資料一覧をご利用ください',ko:'목록 로딩이 느리면 텍스트 자료 목록을 이용하세요','zh-Hans':'加载较慢时，可直接查看全部档案（文字目录）','zh-Hant':'載入較慢時，可直接查看全部檔案（文字目錄）'})[lang];
}

function buildTextArchive(docs, lang) {
  const l = text[lang];
  const ordered = [...docs].sort((a, b) => b.release.localeCompare(a.release));
  const releases = [...new Set(ordered.map(doc => doc.release))];
  const canonicalPath = `/${lang}/archive-text/`;
  const description = (seoText[lang] || seoText.en).homeDescription;
  const rows = group => group.map(doc => `<a class="static-row" href="../records/${doc.slug}/"><strong>${esc(langTitle(doc, lang))}</strong><span>.${esc(doc.type)}</span></a>`).join('\n');
  return pageShell({lang, title:`${l.all} · ${l.home}`, description, canonicalPath, depth:2,
    schema:[collectionSchema(lang,l.all,description,canonicalPath,ordered),breadcrumbSchema(lang,[{name:l.home,path:`/${lang}/`},{name:l.all,path:canonicalPath}])],
    body:`<main class="static-main"><section class="static-panel text-archive"><h1>${esc(l.all)}</h1><p>${docs.length} ${esc(l.records)}</p><nav class="text-archive-releases" aria-label="${esc(l.release)}">${releases.map(release => `<a href="#${slug(release)}">${esc(releaseLabel(release,lang))}</a>`).join('\n')}</nav>${releases.map(release => {const group=ordered.filter(doc=>doc.release===release);return `<section id="${slug(release)}" class="text-archive-release"><h2>${esc(releaseLabel(release,lang))} · ${group.length}</h2><div class="static-list">${rows(group)}</div></section>`}).join('\n')}</section></main>`});
}

function buildInteractiveHome(lang, template, docs) {
  const filterRowPattern = /<div class="interactive-filter-row" data-filter-row="(release|type|agency|year|location)">[\s\S]*?<div class="interactive-filter-options"[^>]*><\/div>\s*<\/div>/g;
  const filterRows = new Map([...template.matchAll(filterRowPattern)].map(match => [match[1], match[0]]));
  const filterOrder = ['release', 'type', 'agency', 'year', 'location'];
  if (filterRows.size !== filterOrder.length) throw new Error('Homepage filter rows are incomplete');
  let filterIndex = 0;
  template = template.replace(filterRowPattern, () => filterRows.get(filterOrder[filterIndex++]));
  const locale = extraLocales[lang];
  const ui = {...Object.fromEntries(Object.entries(interfaceText).map(([key, values]) => [key, values[langMenuCodes[lang]] || values.en])), ...(locale?.ui || {})};
  const selections = showcaseHtml.selections(read('assets/site.js'));
  const initialItems = Object.entries(selections).sort().reverse().flatMap(([release,codes]) => codes.map(code => {
    const doc=docs.find(item => item.release===release && assetCode(item.id)===code);
    if(!doc) throw new Error(`Missing carousel record: ${code}`);
    const entry=staticPreviews[doc.id], original=urls(doc.imageUrl)[0];
    const preview=entry?.images?.find(image => image.sourceUrl===clean(original))?.url || entry?.preview;
    if(!preview) throw new Error(`Missing carousel preview: ${code}`);
    const title=langTitle(doc,lang), releaseLabel=ui['release_'+release.slice(-2)] || release;
    const alt=doc.previewKind==='pdf-cover'?title:(doc.i18n[lang]?.altZh || doc.altText || doc.id);
    const onerror="const q=(this.dataset.fallbackSrcs||'').split('|').filter(Boolean);if(q.length){this.src=q.shift();this.dataset.fallbackSrcs=q.join('|')}else{const p=this.closest('.showcase-card');if(p)p.classList.add('broken')};";
    const date=doc.releaseDate.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    return {release,title,releaseLabel,url:`./records/${doc.slug}/`,date:date?`${date[1].padStart(2,'0')} ${date[2].padStart(2,'0')} ${date[3].slice(-2)}`:doc.releaseDate,
      imageHtml:`<img src="../${esc(preview.replace(/^\//,''))}" alt="${esc(alt)}" loading="lazy" data-fallback-srcs="" onerror="${esc(onerror)}"><span><b>${esc(releaseLabel)}</b>${esc(title)}</span>`};
  }));
  const initialShowcase = showcaseHtml.render(initialItems);
  const accessibility = {en:['Open menu','Close','Abstract radar visualization','Archive pagination'],es:['Abrir menú','Cerrar','Visualización abstracta del radar','Paginación del archivo'],pt:['Abrir menu','Fechar','Visualização abstrata do radar','Páginas do arquivo'],fr:['Ouvrir le menu','Fermer','Visualisation abstraite du radar','Pagination des archives'],de:['Menü öffnen','Schließen','Abstrakte Radardarstellung','Archivseitennavigation'],ru:['Открыть меню','Закрыть','Абстрактная визуализация радара','Навигация по страницам архива'],ar:['افتح القائمة','إغلاق','عرض تجريدي للرادار','صفحات الأرشيف'],nl:['Menu openen','Sluiten','Abstracte radarvisualisatie','Archiefpaginering'],pl:['Otwórz menu','Zamknij','Abstrakcyjna wizualizacja radaru','Strony archiwum'],ja:['メニューを開く','閉じる','抽象的なレーダー表示','アーカイブのページ切替'],ko:['메뉴 열기','닫기','추상 레이더 시각화','기록 페이지 탐색'],'zh-Hans':['打开菜单','关闭','抽象雷达资料可视化','档案分页'],'zh-Hant':['開啟選單','關閉','抽象雷達資料視覺化','檔案分頁']};
  const sourceAccessibility = [['打开菜单','開啟選單'],['关闭','關閉'],['抽象雷达资料可视化','抽象雷達資料視覺化'],['档案分页','檔案分頁']];
  const latestBundle = releaseDownloadBundles.at(-1);
  const latestDateCode = latestBundle.date.slice(5).replace('-', ' ') + ' ' + latestBundle.date.slice(2, 4);
  const loadingLabel = ({en:'Loading featured records…',es:'Cargando archivos destacados…',pt:'Carregando registros em destaque…',fr:'Chargement des archives à la une…',de:'Ausgewählte Akten werden geladen…',ru:'Загрузка избранных материалов…',ar:'جارٍ تحميل السجلات المميزة…',nl:'Uitgelichte archiefstukken laden…',pl:'Ładowanie wyróżnionych materiałów…',ja:'注目記録を読み込み中…',ko:'주요 기록을 불러오는 중…','zh-Hans':'正在加载重点档案…','zh-Hant':'正在載入重點檔案…'})[lang];
  const footer = footerHtml('../', lang)
    .replace(new RegExp(`href="../${lang}/`, 'g'), `href="./`)
    .replace(/href="\.\.\/"/g, 'href="../"');
  const fallbackRows = [...docs].sort((a, b) => b.release.localeCompare(a.release)).slice(0, 20).map(doc => `<tr class="record-link-row" data-static-fallback="true" data-record-id="${esc(doc.id)}" data-record-url="./records/${doc.slug}/"><td class="fname" colspan="6"><a class="db-record-link" href="./records/${doc.slug}/">${esc(langTitle(doc, lang))}</a></td></tr>`).join('\n');
  return template
    .replace(/(<div\b[^>]*id="showcase-(?:tabs|track|dots)"[^>]*>)[\s\S]*?(<\/div>)/g, '$1$2')
    .replace(/\s*<link\b[^>]*(?:fonts\.googleapis\.com|fonts\.gstatic\.com)[^>]*>/g, '')
    .replace(/(<tbody id="db-tbody">)[\s\S]*?(<\/tbody>)/, (_, open, close) => open + fallbackRows + close)
    .replace(/\s*<p\b[^>]*id="archive-load-fallback"[^>]*>[\s\S]*?<\/p>/g, '')
    .replace('<div class="db-table-wrap">', `<p class="archive-load-fallback" id="archive-load-fallback"><a href="./archive-text/">${esc(archiveFallbackLabel(lang))}</a></p>\n      <div class="db-table-wrap">`)
    .replace(/\s*<a data-dir="(?:nl|pl)"[^>]*>[\s\S]*?<\/a>/g, '')
    .replace(/(<a data-dir="ja"[^>]*>)/g, '<a data-dir="nl" data-lang="nl" href="../nl/">Nederlands</a>\n          <a data-dir="pl" data-lang="pl" href="../pl/">Polski</a>\n          $1')
    .replace(/2026\.(?:08\.07|10\.23|11\.20)/g, latestBundle.date.replaceAll('-', '.'))
    .replace(/(<b id="hero-record-count">)[^<]*(<\/b>)/, (_, open, close) => `${open}${docs.length}${close}`)
    .replace(/(<span><b>)\d{2}(<\/b>)/, (_, open, close) => `${open}${String(releaseDownloadBundles.length).padStart(2,'0')}${close}`)
    .replace(/<meta name="viewport" content="width=device-width, initial-scale=1.0">\s*(?:<script>try\{if\(localStorage\.getItem\('uap-view-mode'\)==='desktop'\)document\.querySelector\('meta\[name="viewport"\]'\)\.setAttribute\('content','width=1280, initial-scale=1\.0'\)\}catch\(e\)\{\}<\/script>\s*)?/, `<meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <script>try{if(localStorage.getItem('uap-view-mode')==='desktop')document.querySelector('meta[name="viewport"]').setAttribute('content','width=1280, initial-scale=1.0')}catch(e){}</script>\n  `)
    .replace(/\s*<button class="view-mode-toggle[^>]*data-view-mode-toggle[\s\S]*?<\/button>/g, '')
    .replace(/(<div class="showcase-dots"[^>]*><\/div>\s*<\/div>)\s*<\/div>\s*(?=<\/section>)/g, '$1\n    ')
    .replace(/\s*<div class="showcase-frame">\s*/g, '\n')
    .replace(/\s*<div class="showcase-heading">[\s\S]*?<\/div>\s*/g, '\n')
    .replace(/<section class="release-showcase"([^>]*)>\s*/, `<section class="release-showcase"$1>\n      <div class="showcase-heading"><p class="system-line"><span></span> RELEASE SHOWCASE</p><h2 id="showcase-title">${esc(showcaseTitleLabel(lang))}</h2></div>\n      `)
    .replace(/(<div class="showcase-heading">[\s\S]*?<\/div>\s*)<div class="showcase-side">/, `$1<div class="showcase-frame">\n        <div class="showcase-side">`)
    .replace(/<div class="showcase-main">\s*<div class="showcase-topline">/, `<div class="showcase-main">\n        <div class="showcase-topline">`)
    .replace(/(<div class="showcase-dots"[^>]*><\/div>\s*<\/div>)\s*(?=<\/section>)/, `$1\n      </div>\n    `)
    .replace(/(<h2 data-i18n="section_title">)[\s\S]*?(<\/h2>)/, `$1${esc(text[lang].archive)}$2`)
    .replace(/href="#archive"/g, 'href="#releases"')
    .replace(/href="#about" data-i18n="nav_about"/g, 'href="./about/" data-i18n="nav_about"')
    .replace(/href="#about" onclick="closeMobile\(\)" data-i18n="nav_about"/g, 'href="./about/" onclick="closeMobile()" data-i18n="nav_about"')
    .replace(/(<a href="\.\/about\/" data-i18n="nav_about">)[^<]*(<\/a>)/g, (_, open, close) => `${open}${esc(navAboutLabel(lang))}${close}`)
    .replace(/(<a href="\.\/about\/" onclick="closeMobile\(\)" data-i18n="nav_about">)[^<]*(<\/a>)/g, (_, open, close) => `${open}${esc(navAboutLabel(lang))}${close}`)
    .replace(/\s*<a href="\.\/downloads\/"[^>]*>[\s\S]*?<\/a>/g, '')
    .replace(/\s*<section class="notice(?: about-notice)?" id="about">[\s\S]*?<\/section>\s*/g, '\n')
    .replace(/\s*<section class="release-download-panel"[\s\S]*?<\/section>\s*/g, '\n')
    .replace(/\s*<link rel="canonical" href="[^"]+">\s*/g, '\n')
    .replace(/\s*<link rel="alternate" hreflang="[^"]+" href="[^"]+">\s*/g, '\n')
    .replace(/\s*<link rel="icon"[^>]+>\s*/g, '\n')
    .replace(/\s*<link rel="apple-touch-icon"[^>]+>\s*/g, '\n')
    .replace(/\s*<link rel="manifest"[^>]+>\s*/g, '\n')
    .replace(/\s*<meta name="theme-color" content="[^"]+">\s*/g, '\n')
    .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '\n')
    .replace(/\s*<script async src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-2222469808721720"[\s\S]*?<\/script>\s*/g, '\n')
    .replace(/\s*<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-ZND85JXQ6M"><\/script>\s*<script>[\s\S]*?gtag\('config', 'G-ZND85JXQ6M'\);[\s\S]*?<\/script>\s*/g, '\n')
    .replace(/\s*<script src="[^"\n]*assets\/site-services\.js[^"\n]*"><\/script>\s*/g, '\n')
    .replace(/aria-label="([^"]*)"/g, (all, value) => lang === 'pl' ? `aria-label="${esc(({'抽象雷达资料可视化':'Abstrakcyjna wizualizacja radaru','档案分页':'Strony archiwum','打开菜单':'Otwórz menu','关闭':'Zamknij','UAP release showcase':'Wyróżnione materiały UAP','Release showcase tabs':'Publikacje','Previous release item':'Poprzedni materiał','Next release item':'Następny materiał','Showcase navigation':'Nawigacja wyróżnionych materiałów','Advertisement':'Reklama','Site policies':'Zasady strony'})[value] || value)}"` : all)
    .replace(/<summary>语言 \/ Language<\/summary>/g, lang === 'pl' ? '<summary>Język</summary>' : '<summary>语言 / Language</summary>')
    .replace(/(<p id="showcase-summary">)[\s\S]*?(<\/p>)/, (all, open, close) => lang === 'pl' ? open + 'Ładowanie wyróżnionych materiałów…' + close : all)
    .replace(/aria-label="抽象雷达资料可视化"/g, lang === 'nl' ? 'aria-label="Abstracte radarvisualisatie"' : 'aria-label="抽象雷达资料可视化"')
    .replace(/aria-label="档案分页"/g, lang === 'nl' ? 'aria-label="Archiefpaginering"' : 'aria-label="档案分页"')
    .replace(/<summary>语言 \/ Language<\/summary>/g, lang === 'nl' ? '<summary>Taal</summary>' : '<summary>语言 / Language</summary>')
    .replace(/(<p id="showcase-summary">)[\s\S]*?(<\/p>)/, (all, open, close) => lang === 'nl' ? open + 'Uitgelichte archiefstukken laden…' + close : all)
    .replace(/aria-label="([^"]*)"/g, (all, value) => lang === 'nl' ? `aria-label="${esc(({'打开菜单':'Menu openen','关闭':'Sluiten','UAP release showcase':'Uitgelichte UAP-archiefstukken','Release showcase tabs':'Publicaties','Previous release item':'Vorig archiefstuk','Next release item':'Volgend archiefstuk','Showcase navigation':'Navigatie door uitgelichte archiefstukken','Advertisement':'Advertentie','Site policies':'Websitebeleid'})[value] || value)}"` : all)
    .replace(/<input\b[^>]*data-i18n-placeholder="([^"]+)"[^>]*>/g, (all, key) => ui[key] ? all.replace(/placeholder="[^"]*"/, `placeholder="${esc(ui[key])}"`) : all)
    .replace(/<html[^>]*>/, `<html lang="${text[lang].lang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(homeSeoTitle(lang))}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc((seoText[lang] || seoText.en).homeDescription)}">`)
    .replace(/href="\.\/assets\//g, 'href="../assets/')
    .replace(/src="\.\/assets\//g, 'src="../assets/')
    .replace(/assets\/style\.css\?v=[^"]+/g, `assets/style.css?v=${assetVersion}`)
    .replace(/assets\/site\.js\?v=[^"]+/g, `assets/site.js?v=${assetVersion}`)
    .replace(/assets\/(db-data|dvids-map|i18n-ui)\.js\?v=[^"]+/g, (_, name) => `assets/${name}.js?v=${assetVersion}`)
    .replace(/\s*<script src="[^"]*assets\/locale-(?:nl|pl)\.js[^"]*"><\/script>/g, '')
    .replace(/(<script src="[^"]*assets\/i18n-ui\.js[^"]*"><\/script>)/, `$1\n  <script src="../assets/locale-nl.js?v=${assetVersion}"></script>\n  <script src="../assets/locale-pl.js?v=${assetVersion}"></script>`)
    .replace(/最近批次：2026\.(?:06\.12|07\.10)/g, '最近批次：2026.11.20')
    .replace(/latest release: 2026\.(?:06\.12|07\.10)/g, 'latest release: 2026.11.20')
    .replace(/最新公開: 2026\.(?:06\.12|07\.10)/g, '最新公開: 2026.11.20')
    .replace(/última publicación: 2026\.(?:06\.12|07\.10)/g, 'última publicación: 2026.11.20')
    .replace(/收录[三四]个公开批次/g, '收录八个公开批次')
    .replace(/收錄[三四]個公開批次/g, '收錄八個公開批次')
    .replace(/Includes (?:three|four) public releases/g, 'Includes eight public releases')
    .replace(/[34]回分の公開資料を収録/g, '8回分の公開資料を収録')
    .replace(/Incluye (?:tres|cuatro) publicaciones públicas/g, 'Incluye ocho publicaciones públicas')
    .replace(/\s*<script src="\.\.\/assets\/release-04-r2-documents\.js\?v=[^"]+"><\/script>/g, '')
    .replace(/\s*<script src="\.\.\/assets\/release-r2-media\.js\?v=[^"]+"><\/script>/g, '')
    .replace(/\s*<script src="\.\.\/assets\/release-06-07-media\.js\?v=[^"]+"><\/script>/g, '')
    .replace(/\s*<script src="\.\.\/assets\/static-previews\.js\?v=[^"]+"><\/script>/g, '')
    .replace(/\s*<script src="\.\.\/assets\/archive-filters\.js\?v=[^"]+"><\/script>/g, '')
    .replace(/\s*<script src="\.\.\/assets\/official-(?:video-downloads|download)[^"]*"><\/script>/g, '')
    .replace(/\s*<script src="\.\.\/assets\/record-format\.js\?v=[^"]+"><\/script>/g, '')
    .replace(/\s*<script src="[^"]*assets\/record-relations\.js[^"]*"><\/script>\s*/g, '\n')
    .replace(/(\s*)<script src="\.\.\/assets\/site\.js/g, `$1<script src="../assets/static-previews.js?v=${assetVersion}"></script>$1<script src="../assets/archive-filters.js?v=${assetVersion}"></script>$1<script src="../assets/official-video-downloads.js?v=${assetVersion}"></script>$1<script src="../assets/official-download.js?v=${assetVersion}"></script>$1<script src="../assets/record-format.js?v=${assetVersion}"></script>$1<script src="../assets/record-relations.js?v=${assetVersion}"></script>$1<script src="../assets/site.js`)
    .replace('</head>', `  ${servicesScript('../')}\n</head>`)
    .replace(/(<a href="#releases" data-i18n="nav_archive">[\s\S]*?<\/a>)/, `$1\n      <a href="./downloads/">${esc(downloadsLabel(lang))}</a>`)
    .replace(/(<a href="#releases" onclick="closeMobile\(\)" data-i18n="nav_archive">[\s\S]*?<\/a>)/, `$1\n    <a href="./downloads/" onclick="closeMobile()">${esc(downloadsLabel(lang))}</a>`)
    .replace(/(<a class="source-link" href="https:\/\/www\.war\.gov\/UFO\/" target="_blank" rel="noopener" data-i18n="nav_source">[\s\S]*?<\/a>)/, `$1\n      <button class="view-mode-toggle" type="button" data-view-mode-toggle onclick="uapToggleViewMode(event)">PC</button>`)
    .replace(/(<a href="\.\/about\/" onclick="closeMobile\(\)" data-i18n="nav_about">[\s\S]*?<\/a>)/, `$1\n    <button class="view-mode-toggle mobile-view-mode-toggle" type="button" data-view-mode-toggle onclick="uapToggleViewMode(event)">PC</button>`)
    .replace(/href="\.\/en\/"/g, 'href="../en/"')
    .replace(/href="\.\/ja\/"/g, 'href="../ja/"')
    .replace(/href="\.\/es\/"/g, 'href="../es/"')
    .replace('</head>', `  ${homeSeoLinks(lang, '../')}\n</head>`)
    .replace(/href="\.\/"/g, 'href="../"')
    .replace(/<a class="brand" href="\.\.\/">/, '<a class="brand" href="./">')
    .replace(/<footer>[\s\S]*?<\/footer>/, footer)
    .replace(/(<([a-z0-9]+)\b[^>]*data-i18n(?:-html)?="([^"]+)"[^>]*>)([\s\S]*?)(<\/\2>)/gi, (all, open, tag, key, value, close) => ui[key] ? open + (open.includes('data-i18n-html=') ? ui[key] : esc(ui[key])) + close : all)
    .replace(/(data-i18n-placeholder="([^"]+)"[^>]*placeholder=")[^"]*/g, (all, open, key) => ui[key] ? open + esc(ui[key]) : all)
    .replace(/(<p id="showcase-summary">)[\s\S]*?(<\/p>)/, (_, open, close) => open + esc(loadingLabel) + close)
    .replace(/(<span id="showcase-date">)[^<]*(<\/span>)/, (_, open, close) => open + '[' + latestDateCode + ']' + close)
    .replace(/(<details\b[^>]*class="[^"]*\blang-menu\b[^"]*"[^>]*>\s*<summary>)[\s\S]*?(<\/summary>)/g, (_, open, close) => open + esc(ui.lang_label || text[lang].language) + close)
    .replace(/aria-label="([^"]*)"/g, (all, value) => { const index = sourceAccessibility.findIndex(labels => labels.includes(value)); return index < 0 ? all : `aria-label="${esc(accessibility[lang][index])}"`; })
    .replace(/(<select id="db-release">)[\s\S]*?(<\/select>)/, (_, open, close) => open + `<option value="all" data-i18n="opt_all_release">${esc(ui.opt_all_release)}</option>` + releaseDownloadBundles.map(bundle => `<option value="RELEASE ${bundle.release}" data-i18n="release_${bundle.release}">${esc(ui['release_' + bundle.release])}</option>`).join('') + close)
    .replace(/(<p id="showcase-summary">)[\s\S]*?(<\/p>)/,(_,open,close)=>open+initialShowcase.summary+close)
    .replace(/(<span id="showcase-date">)[\s\S]*?(<\/span>)/,(_,open,close)=>open+initialShowcase.date+close)
    .replace(/(<div\b[^>]*id="showcase-(tabs|track|dots)"[^>]*>)[\s\S]*?(<\/div>)/g,(_,open,key,close)=>open+initialShowcase[key]+close);
}

function recordDateLabel(doc, lang) { return doc.detailDate?.kind === 'dateTaken' ? dateTakenLabel(lang) : text[lang].date; }

function dateTakenLabel(lang) { return ({pl: "Data wykonania", nl: "Opnamedatum", "en": "Date taken", "es": "Fecha de captura", "pt": "Data da captura", "fr": "Date de prise de vue", "de": "Aufnahmedatum", "ru": "Дата съёмки", "ar": "تاريخ التسجيل", "ja": "撮影日", "ko": "촬영일", "zh-Hans": "拍摄日期", "zh-Hant": "拍攝日期"})[lang]; }

function buildRecordPage(doc, lang, docs) {
  const l = text[lang];
  const title = langTitle(doc, lang);
  const detailDate = doc.detailDate;
  const detailDateLabel = detailDate.kind === 'dateTaken' ? dateTakenLabel(lang) : l.date;
  const description = metaDescription(doc, lang);
  const canonicalPath = `/${lang}/records/${doc.slug}/`;
  const officialDescription = doc.description || '';
  const languageDescription = langDescription(doc, lang);
  const descriptionBlocks = [
    lang !== 'en' && languageDescription
      ? `<h2 id="record-description-title">${esc(l.official)}</h2><div class="static-record-description" tabindex="0" role="region" aria-labelledby="record-description-title">${paragraphs(languageDescription, lang, doc.redaction, officialDescription)}</div>`
      : '',
    lang === 'en' && officialDescription ? `<h2 id="record-description-title">${esc(l.official)}</h2><div class="static-record-description" tabindex="0" role="region" aria-labelledby="record-description-title">${paragraphs(officialDescription, lang, doc.redaction)}</div>` : ''
  ].filter(Boolean).join('\n        ');
  const mediaPreview = staticMediaPreview(doc, lang, title, docs);
  const virinMeta = doc.virin ? `\n          <dt>VIRIN</dt><dd>${esc(doc.virin)}</dd>` : '';
  const backHref = `../../../${lang}/#releases`;
  const backHandler = "try{if(document.referrer&&new URL(document.referrer).origin===location.origin&&history.length>1){history.back();return false}}catch(e){}";
  const schema = recordSchemas(doc, lang, title, description, canonicalPath);
  const fullText = assetCode(doc.id) === 'CIAUAPD027' ? searchContent.renderTranslation(ciaChineseText, lang) : '';
  const body = `<main class="static-main static-record">
    <section class="static-record-head">
      <a class="static-back-link" href="${esc(backHref)}" onclick="${backHandler}">← ${esc(l.backToList)}</a>
      <p class="system-line"><span></span> ASSET RECORD</p>
      <h1>${esc(title)}</h1>
<p>${esc(description)}</p>
    </section>
    ${manualAdSlot('record-after-head')}
    <section class="static-record-grid">
      <article class="static-panel static-record-copy">
        <h2>${esc(l.summary)}</h2>
        <p>${esc(structuredSummary(doc, lang))}</p>
        ${descriptionBlocks}
        <h2>${esc((seoText[lang] || seoText.en).mediaDetails)}</h2>
        <p>${esc(mediaDetailsText(doc, lang))}</p>
        <dl class="static-meta">
          <dt>${esc(l.agency)}</dt><dd>${esc(agencyLabel(doc.agency, lang))}</dd>
          <dt>${esc(l.release)}</dt><dd>${esc(releaseLabel(doc.release, lang))}</dd>
          <dt>${esc(detailDateLabel)}</dt><dd data-record-date-kind="${esc(detailDate.kind)}" data-record-date-raw="${esc(detailDate.value || 'N/A')}">${esc(recordFormat.formatDate(detailDate.value || 'N/A', lang))}</dd>
          <dt>${esc(l.location)}</dt><dd>${esc(langLocation(doc, lang))}</dd>
          <dt>${esc(l.type)}</dt><dd>.${esc(doc.type)}</dd>${virinMeta}
        </dl>
      </article>
      <aside class="static-panel static-record-media">
        ${mediaPreview}
      </aside>
    </section>${fullText ? '\n    ' + fullText : ''}
  </main>`;
  return pageShell({lang, title: `${seoRecordTitle(doc, lang, title)} · ${l.home}`, description, canonicalPath, body, depth: 3, schema});
}

function staticOfficialRecordPage(doc) {
  const n = clean(doc.release).match(/(\d{2})$/)?.[1] || '04';
  const hash = clean(doc.id || '')
    .replace(/\s+/g, '-')
    .replace(/[^A-Za-z0-9\-_]/g, '')
    .replace(/-+/g, '-');
  return ['06', '07', '08', '09'].includes(n)
    ? `https://www.war.gov/UFO/?releaseDate=Release+${n}&release=${n}#${hash}`
    : `https://www.war.gov/UFO/release/${n}/?releaseDate=Release+${n}#${hash}`;
}

function relatedRecords(doc, docs) {
  return recordRelations.related(doc, docs, officialRelations);
}

function currentRecordDownloadUrl(doc, media) {
  return officialDownload.select(doc, recordDates, officialDownloadVideos);
}

function currentRecordDownloadName(doc, url) {
  const base = clean(doc.id).split(',')[0].replace(/[^A-Za-z0-9_-]/g, '-') || 'uap-record';
  const ext = clean(url).split('?')[0].match(/\.([a-z0-9]+)$/i)?.[1] || clean(doc.type).toLowerCase() || 'file';
  return `${base}.${ext.toLowerCase()}`;
}

function coverPreviewLabel(lang) { return ({pl: "Oficjalna miniatura jest niedostępna; podgląd przedstawia pierwszą stronę oryginalnego pliku PDF.", nl: "De officiële miniatuur is niet beschikbaar; dit voorbeeld toont de eerste pagina van de oorspronkelijke PDF.", "en": "The official thumbnail is unavailable; this preview shows the first page of the original PDF.", "zh-Hans": "官方缩略图暂不可用；当前预览为原始 PDF 的首页。", "zh-Hant": "官方縮圖暫不可用；目前預覽為原始 PDF 的首頁。", "ja": "公式サムネイルを取得できないため、元のPDFの最初のページを表示しています。", "es": "La miniatura oficial no está disponible; se muestra la primera página del PDF original.", "pt": "A miniatura oficial está indisponível; esta prévia mostra a primeira página do PDF original.", "ru": "Официальная миниатюра недоступна; показана первая страница исходного PDF.", "fr": "La miniature officielle est indisponible ; cet aperçu affiche la première page du PDF original.", "de": "Die offizielle Miniaturansicht ist nicht verfügbar; angezeigt wird die erste Seite der Original-PDF.", "ko": "공식 썸네일을 사용할 수 없어 원본 PDF의 첫 페이지를 표시합니다.", "ar": "الصورة المصغرة الرسمية غير متاحة؛ تعرض هذه المعاينة الصفحة الأولى من ملف PDF الأصلي."})[lang] || ""; }

function staticMediaPreview(doc, lang, title, docs) {
  const image = urls(doc.imageUrl)[0] || (doc.type === 'VID' ? doc.videoMetadata?.thumbnailUrl : '') || '';
  const r2Image = doc.r2ImageUrl || '';
  const localImage = r2Image;
  const video = urls(doc.videoUrl || '')[0] || '';
  const youtube = doc.youtubeUrl || '';
  const blocked = {
    pl: 'Oficjalne źródło blokuje podgląd na innych stronach. Otwórz oficjalne źródło lub pobierz ten plik.',
    nl: 'De officiële bron blokkeert externe voorbeelden. Open de officiële bron of download dit archiefstuk.',
    en: 'The official source blocks external previews. Open the official source or use the record download.',
    ja: '公式ソースが外部サイトでのプレビュー表示をブロックしています。公式ソースを開くか、この記録のファイルをダウンロードしてください。',
    es: 'La fuente oficial bloquea la vista previa externa. Abre la fuente oficial o descarga este registro.',
    'zh-Hans': '官方源站阻止外链预览。请打开官方来源或下载当前档案。',
    'zh-Hant': '官方來源網站阻止外連預覽。請開啟官方來源或下載目前檔案。'
  }[lang] || 'The official source blocks external previews. Open the official source or use the record download.';
  const fallback = `<div class="real-file media-fallback"><b>.${esc(doc.type)}</b><span>${esc(title)}</span><small>${esc(blocked)}</small></div>`;
  const officialUrl = staticOfficialRecordPage(doc);
  const downloadUrl = currentRecordDownloadUrl(doc, {image, r2Image, localImage, video});
  const downloadName = downloadUrl ? currentRecordDownloadName(doc, downloadUrl) : '';
  const translatedDocument = ({DOWUAPD174: {
    'es': {path: '/assets/translations/es/DOW-UAP-D174_es.pdf', filename: 'DOW-UAP-D174_Informe_del_rancho_de_Utah_es.pdf', label: 'Descargar traducción al español (PDF) ↓', original: 'Descargar original oficial en inglés (PDF) ↓', note: 'Traducción no oficial basada en la versión en chino tradicional. Prevalece el original en inglés.'},
    'zh-Hant': {path: '/assets/translations/zh-Hant/DOW-UAP-D174_zh-Hant.pdf', filename: 'DOW-UAP-D174_猶他州牧場調查報告_繁體中文.pdf', label: '下載繁體中文譯本（PDF）↓', original: '下載官方英文原文（PDF）↓', note: '非官方翻譯，內容請以英文原文為準。'},
    'zh-Hans': {path: '/assets/translations/zh-Hans/DOW-UAP-D174_zh-Hans.pdf', filename: 'DOW-UAP-D174_犹他州牧场调查报告_简体中文.pdf', label: '下载简体中文译本（PDF）↓', original: '下载官方英文原文（PDF）↓', note: '非官方翻译，内容请以英文原文为准。'}
  }, CIAUAPD027: {
    'zh-Hant': {path: '/assets/translations/zh-Hant/CIA-UAP-D027_zh-Hant.pdf', filename: 'CIA-UAP-D027_1952年飛碟簡報_繁體中文.pdf', label: '下載繁體中文譯本（PDF）↓', original: '下載官方英文原文（PDF）↓', note: '非官方翻譯；英中逐頁對照。內容以英文原件為準。'},
    'zh-Hans': {path: '/assets/translations/zh-Hans/CIA-UAP-D027_zh-Hans.pdf', filename: 'CIA-UAP-D027_1952年飞碟简报_简体中文.pdf', label: '下载简体中文译本（PDF）↓', original: '下载官方英文原文（PDF）↓', note: '非官方翻译；英中逐页对照。内容以英文原件为准。'}
  }})[assetCode(doc.id)]?.[lang] || null;
  const downloadLabel = translatedDocument ? translatedDocument.original : text[lang].downloadCurrent;
  const downloadCurrent = downloadUrl ? `<a class="static-media-button" href="${esc(downloadUrl)}" download="${esc(downloadName)}" target="_blank" data-download-source="official" data-download-url="${esc(downloadUrl)}" data-download-filename="${esc(downloadName)}" rel="noopener">${esc(downloadLabel)}</a>` : '';
  const downloadTranslation = translatedDocument
    ? `<a class="static-media-button" href="${esc(translatedDocument.path)}" download="${esc(translatedDocument.filename)}" data-translation-download="${esc(lang)}">${esc(translatedDocument.label)}</a><small class="static-muted">${esc(translatedDocument.note)}</small>`
    : '';
  const openOfficial = `<a class="static-media-button" href="${esc(officialUrl)}" target="_blank" rel="noopener">${esc(text[lang].source)} ↗</a>`;
  const relatedLinks = relatedRecords(doc, docs)
    .map(related => `<a class="static-related-link" href="../${esc(related.slug)}/"><span class="related-release">[${esc(releaseLabel(related.release, lang))}]</span> ${esc(langTitle(related, lang))} <span class="related-type">[.${esc(related.type)}]</span></a>`)
    .join('\n            ');
  const relatedBlock = relatedLinks ? `<div class="static-related-records" tabindex="0" role="region" aria-labelledby="record-related-title">
            <b id="record-related-title">${esc(text[lang].relatedMedia)}</b>
            ${relatedLinks}
          </div>` : '';
  let preview = '';
  if (youtube) {
    preview = `<iframe class="youtube-embed" src="${esc(youtube)}" title="${esc(title)}" loading="${doc.type === 'VID' ? 'eager' : 'lazy'}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
  } else if (video) {
    preview = `<video class="static-video-preview" controls playsinline preload="none"${r2Image ? ` poster="${esc(r2Image)}"` : ''}><source src="${esc(video)}" type="video/mp4"></video>`;
  } else if (r2Image) {
    const fallbackSrcs = '';
    preview = `<img src="${esc(r2Image)}" data-fallback-srcs="${esc(fallbackSrcs)}" alt="${esc((doc.previewKind === 'pdf-cover' ? title : doc.i18n?.[lang]?.altZh || title))}" onerror="const q=(this.dataset.fallbackSrcs||'').split('|').filter(Boolean);if(q.length){this.src=q.shift();this.dataset.fallbackSrcs=q.join('|')}else{this.parentNode.classList.add('broken')}">${fallback}`;
  } else {
    preview = `<div class="real-file"><b>.${esc(doc.type)}</b><span>${esc(title)}</span><small>${esc(blocked)}</small></div>`;
  }
  const coverNote = doc.previewKind === 'pdf-cover' ? `<small class="static-muted">${esc(coverPreviewLabel(lang))}</small>` : '';
  const readFullText = assetCode(doc.id) === 'CIAUAPD027' && ciaChineseText.languages[lang]
    ? `<a class="static-media-button" href="#record-full-text" data-full-text-link>${esc(searchContent.fullTextLabels(lang,ciaChineseText.sourcePages).link)}</a>` : '';
  const actions = [coverNote, downloadCurrent, downloadTranslation, readFullText, openOfficial].filter(Boolean).join('\n          ');
  return `<div class="static-preview static-preview-${esc(doc.type.toLowerCase())}">
          ${preview}
        </div>
        <div class="static-media-actions">
          ${actions}
        </div>${relatedBlock ? `\n        ${relatedBlock}` : ''}`;
}

function normalizeDescriptionBreaks(value) {
  return recordFormat.normalizeDescription(value);
}

function paragraphs(value, lang = 'en', redactionFlag = false, officialDescription = value) {
  const parts = recordFormat.normalizeDescription(value, officialDescription).split(/\n{2,}/).map(clean).filter(Boolean);
  if (redactionFlag && !parts.some(isRedactionParagraph)) parts.push(text.en.redactionNotice);
  return parts.map(p => {
    const redaction = isRedactionParagraph(p);
    const rendered = redaction ? redactionTemplate(lang) : p;
    return `<p${redaction ? ' class="record-redaction-text"' : ''}>${descriptionHtml(rendered)}</p>`;
  }).join('');
}

function redactionTemplate(lang = 'en') {
  return (text[lang] && text[lang].redactionNotice) || text.en.redactionNotice;
}

function descriptionHtml(value) {
  return recordFormat.descriptionHtml(value);
}

function isRedactionParagraph(value) {
  const text = clean(value).toLowerCase();
  return text.startsWith('niektóre fragmenty zostały zaczernione') || text.startsWith('wprowadzono zmiany w celu ochrony') || text.startsWith('er zijn redacties') || text.startsWith('er zijn delen onleesbaar gemaakt') || text.startsWith('delen zijn onleesbaar gemaakt') || text.startsWith('redactions have been made') ||
    text.startsWith('為了保護') ||
    text.startsWith('为了保护') ||
    text.startsWith('為保護') ||
    text.startsWith('为保护') ||
    text.startsWith('se han realizado censuras') ||
    text.startsWith('se han hecho redacciones') ||
    text.includes('黒塗り処理') ||
    text.includes('編集が行われ');
}

function buildGroupLanding(docs, lang, kind, title, cards) {
  const l = text[lang];
  const body = `<main class="static-main">
    <section class="static-hero">
      <p class="system-line"><span></span> ${esc(kind.toUpperCase())}</p>
      <h1>${esc(title)}</h1>
      <p>${esc(l.generated)}</p>
    </section>
    <section class="static-panel"><div class="static-index-grid">${cards}</div></section>
  </main>`;
  return pageShell({lang, title: `${title} · ${l.home}`, description: l.generated, canonicalPath: `/${lang}/${kind}/`, body, depth: 2});
}

function buildGroupPage(docs, lang, kind, groupSlug, label) {
  const l = text[lang];
  const body = `<main class="static-main">
    <section class="static-hero">
      <p class="system-line"><span></span> ${esc(kind.toUpperCase())}</p>
      <h1>${esc(label)}</h1>
      <p>${docs.length} ${esc(l.records)} · ${esc(l.generated)}</p>
    </section>
    <section class="static-panel"><div class="static-list">${cardList(docs, lang, '../../records/')}</div></section>
  </main>`;
  return pageShell({lang, title: `${label} · ${l.home}`, description: `${label}: ${docs.length} ${l.records}. ${l.generated}`, canonicalPath: `/${lang}/${kind}/${groupSlug}/`, body, depth: 3});
}

function buildLegacyRedirect(legacyPath, destination) {
  const lang = legacyPath.split('/')[1];
  const l = text[lang];
  const url = absoluteSitePath(destination);
  return `<!doctype html>
<html lang="${esc(l.lang)}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="0; url=${esc(url)}">
<link rel="canonical" href="${esc(url.split('#')[0])}"><title>${esc(l.home)}</title></head>
<body><h1>${esc(l.home)}</h1><a href="${esc(url)}">${esc(l.backToList)}</a></body></html>\n`;
}

function buildVideoSitemap(docs) {
  const entries = [];
  for (const lang of generatedDirs) for (const doc of docs) {
    const media = mediaUrls(doc);
    if (doc.type !== 'VID' || !(media.video || media.youtube)) continue;
    const poster = media.r2Image || media.image;
    if (!poster) throw new Error(`Video poster missing: ${doc.id}`);
    const title = [...langTitle(doc, lang)].slice(0, 100).join('');
    const description = [...clean(langDescription(doc, lang)).replace(/\s+/g, ' ')].slice(0, 2048).join('') || title;
    entries.push(`  <url><loc>${esc(absoluteSitePath(`/${lang}/records/${doc.slug}/`))}</loc><video:video>
    <video:thumbnail_loc>${esc(absoluteSitePath(poster))}</video:thumbnail_loc>
    <video:title>${esc(title)}</video:title><video:description>${esc(description)}</video:description>
    ${media.video ? `<video:content_loc>${esc(media.video)}</video:content_loc>` : `<video:player_loc>${esc(media.youtube)}</video:player_loc>`}
    <video:publication_date>${esc(doc.videoMetadata.uploadDate)}</video:publication_date>
  </video:video></url>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${entries.join('\n')}\n</urlset>\n`;
}

function build() {
  const stateFile = 'assets/sitemap-state.json';
  const previousState = fs.existsSync(path.join(root, stateFile)) ? JSON.parse(read(stateFile)) : {};
  // Bootstrap from the published sitemap and existing pages before regeneration.
  if (!Object.keys(previousState).length && fs.existsSync(path.join(root, 'sitemap.xml'))) {
    for (const match of read('sitemap.xml').matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod><\/url>/g)) {
      const pathname = new URL(match[1]).pathname;
      const file = path.join(root, pathname.slice(1), 'index.html');
      if (fs.existsSync(file)) previousState[pathname] = {hash: sitemapDates.fingerprint(fs.readFileSync(file, 'utf8')), lastmod: match[2]};
    }
  }
  writeFile('assets/static-previews.js', `/* Local preview images; provenance and SHA-256 are recorded in static-previews.json. */\nwindow.UAP_STATIC_PREVIEWS = ${JSON.stringify(staticPreviews)};\n`);
  writeFile('assets/db-data.js', read('assets/db-data.js').replace(/const UAP_DATA_VERSION = '[^']+';/, `const UAP_DATA_VERSION = '${assetVersion}';`));
  for (const [lang, locale] of Object.entries(extraLocales)) {
    writeFile(`assets/locale-${lang}.js`, `/* Generated interface translations from locale-${lang}.json. */\nconst UAP_${lang.toUpperCase()}_AGENCIES = ${JSON.stringify(locale.build.agencies)};\nObject.entries(${JSON.stringify(locale.ui)}).forEach(([key, value]) => { if (!UI_TEXT[key]) UI_TEXT[key] = {}; UI_TEXT[key][${JSON.stringify(lang)}] = value; });\n`);
  }
  const interactiveTemplate = read('zh-Hant/index.html');
  const csv = parseCSV(read('assets/uap-data.csv'));
  const translationFiles = {
    'zh-Hans': 'assets/i18n-zh-cn.json',
    'zh-Hant': 'assets/i18n-zh-tw.json',
    nl: 'assets/i18n-nl.json',
    pl: 'assets/i18n-pl.json',
    ja: 'assets/i18n-ja.json',
    es: 'assets/i18n-es.json',
    pt: 'assets/i18n-pt.json',
    ru: 'assets/i18n-ru.json',
    fr: 'assets/i18n-fr.json',
    de: 'assets/i18n-de.json',
    ko: 'assets/i18n-ko.json',
    ar: 'assets/i18n-ar.json'
  };
  const translations = Object.fromEntries(Object.entries(translationFiles).map(([lang, file]) => [
    lang,
    fs.existsSync(path.join(root, file)) ? JSON.parse(read(file)) : []
  ]));
  const docs = csv.map((row, index) => normalize(row, index, translations)).filter(doc => doc.id);
  const urlsForSitemap = [];

  for (const dir of generatedDirs) fs.rmSync(path.join(root, dir), {recursive: true, force: true});

  for (const lang of generatedDirs) {
    writeFile(`${lang}/index.html`, buildInteractiveHome(lang, interactiveTemplate, docs));
    urlsForSitemap.push(`/${lang}/`);
    writeFile(`${lang}/archive-text/index.html`, buildTextArchive(docs, lang));
    urlsForSitemap.push(`/${lang}/archive-text/`);
    for (const slugName of Object.keys(legalPages)) {
      writeFile(`${lang}/${slugName}/index.html`, buildLegalPage(lang, slugName));
      urlsForSitemap.push(`/${lang}/${slugName}/`);
    }
    writeFile(`${lang}/downloads/index.html`, buildDownloadsPage(lang));
    urlsForSitemap.push(`/${lang}/downloads/`);
    for (const doc of docs) {
      writeFile(`${lang}/records/${doc.slug}/index.html`, buildRecordPage(doc, lang, docs));
      urlsForSitemap.push(`/${lang}/records/${doc.slug}/`);
    }
  }

  // Preserve removed inbound URLs without recreating the old index interface.
  for (const [legacyPath, destination] of Object.entries(legacyArchiveRoutes))
    writeFile(`${legacyPath.slice(1)}index.html`, buildLegacyRedirect(legacyPath, destination));

  for (const lang of extraStaticDirs) {
    if (!fs.existsSync(path.join(root, lang, 'index.html'))) continue;
    urlsForSitemap.push(`/${lang}/`);
    for (const slugName of Object.keys(legalPages)) {
      if (fs.existsSync(path.join(root, lang, slugName, 'index.html'))) {
        urlsForSitemap.push(`/${lang}/${slugName}/`);
      }
    }
  }

  const changedDate = process.env.SITEMAP_LASTMOD || new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(changedDate) || Number.isNaN(Date.parse(changedDate))) throw new Error('Invalid sitemap modification date');
  const sitemapState = Object.fromEntries(['/', ...urlsForSitemap].map(u => [u,
    sitemapDates.nextEntry(read(`${u.slice(1)}index.html`), previousState[u], changedDate)]));
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.entries(sitemapState).map(([u, entry]) => `  <url><loc>${siteUrl}${u}</loc><lastmod>${entry.lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`;
  writeFile(stateFile, JSON.stringify(sitemapState, null, 2) + '\n');
  writeFile('sitemap.xml', sitemap);
  // Retain the published sitemap and add language partitions for crawl diagnosis.
  const partitions = generatedDirs.map(lang => ({file:`sitemap-${lang}.xml`, paths:Object.keys(sitemapState).filter(u => u.startsWith(`/${lang}/records/`))}));
  partitions.push({file:'sitemap-pages.xml',paths:Object.keys(sitemapState).filter(u => !/^\/[^/]+\/records\//.test(u))});
  for (const part of partitions) {
    writeFile(part.file, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${part.paths.map(u => `  <url><loc>${siteUrl}${u}</loc><lastmod>${sitemapState[u].lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  }
  writeFile('sitemap-index.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...partitions.map(p => p.file),'video-sitemap.xml'].map(file => `  <sitemap><loc>${siteUrl}/${file}</loc></sitemap>`).join('\n')}\n</sitemapindex>\n`);
  writeFile('video-sitemap.xml', buildVideoSitemap(docs));
  writeFile('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\nSitemap: ${siteUrl}/sitemap-index.xml\nSitemap: ${siteUrl}/video-sitemap.xml\n`);
  console.log(`Generated ${docs.length} records across ${generatedDirs.length} languages.`);
}

build();
writeFile('assets/release-bundles.js', `/* Generated from the release download links. */\nself.UAP_BUNDLES = ${JSON.stringify(Object.fromEntries(releaseDownloadBundles.flatMap(bundle => [[bundleFilename(bundle, 'documents'), documentBundleUrl(bundle)], ...(bundle.videosUrl ? [[bundleFilename(bundle, 'videos'), bundle.videosUrl]] : [])])), null, 2)};\n`);

writeFile('assets/official-video-downloads.js', `/* Official download sources; playback mirrors are configured separately. */\nwindow.UAP_OFFICIAL_VIDEO_DOWNLOADS = ${JSON.stringify(JSON.parse(read('assets/official-video-downloads.json')), null, 2)};\n`);
