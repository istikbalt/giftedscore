import "./globals.css";

export const metadata = {
  title: "Gifted Score | Görünürlükten Bağımsız Kreatif Değer Analizi",
  description: "Yaratıcı eserlerinizi yapay zeka ile analiz edin ve popülariteden bağımsız gerçek sanatsal değerinizi, güçlü yönlerinizi ve gelişim alanlarınızı ortaya çıkaran detaylı Creative Value Raporunuzu alın.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>
        <div className="app-container">
          {/* Ambient Glows for Premium Aesthetics */}
          <div className="ambient-glow-1"></div>
          <div className="ambient-glow-2"></div>
          
          {children}
        </div>
      </body>
    </html>
  );
}
