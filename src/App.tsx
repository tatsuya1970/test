import { useState, useEffect } from 'react';
import { 
  MapPin, 
  Search, 
  Navigation, 
  ExternalLink, 
  Clock, 
  CreditCard,
  Wifi,
  Users,
  Utensils,
  Loader2
} from 'lucide-react';
import './index.css';

interface Restaurant {
  id: string;
  name: string;
  name_kana: string;
  address: string;
  station_name: string;
  catch: string;
  access: string;
  urls: { pc: string; };
  photo: { pc: { l: string; } };
  open: string;
  close: string;
  genre: { name: string; catch: string; };
  budget: { name: string; average: string; };
  card: string;
  non_smoking: string;
  private_room: string;
  wifi: string;
}

// Fixed mock data just in case API key is missing
const MOCK_DATA: Restaurant[] = [
  {
    id: "J000000001",
    name: "和食・海鮮炉端焼き 灯火 (TOMOSHIBI)",
    name_kana: "わしょく・かいせんろばたやき ともしび",
    address: "東京都渋谷区...",
    station_name: "渋谷",
    catch: "産地直送の新鮮な魚介と、全国各地の厳選日本酒を堪能できる和モダンの隠れ家ダイニング。",
    access: "渋谷駅ハチ公口より徒歩3分",
    urls: { pc: "https://www.hotpepper.jp/" },
    photo: { pc: { l: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=1000" } },
    open: "月～日、祝日、祝前日: 17:00～翌0:00",
    close: "不定休",
    genre: { name: "居酒屋", catch: "大人の隠れ家和風居酒屋" },
    budget: { name: "4001～5000円", average: "4000円" },
    card: "利用可",
    non_smoking: "全面禁煙",
    private_room: "あり",
    wifi: "あり"
  }
];

function App() {
  const [loading, setLoading] = useState(false);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [searchRadius, setSearchRadius] = useState('3'); // 3 = 1000m roughly
  const [activeFilter, setActiveFilter] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);

  const filters = [
    { label: 'すべて', value: '' },
    { label: '居酒屋', value: 'G001' },
    { label: 'ダイニングバー', value: 'G002' },
    { label: '和食', value: 'G004' },
    { label: '洋食', value: 'G005' },
    { label: 'イタリアン', value: 'G006' },
    { label: '中華', value: 'G007' },
    { label: '焼肉', value: 'G008' },
    { label: 'カフェ', value: 'G014' },
  ];

  const radiusOptions = [
    { value: '1', label: '300m' },
    { value: '2', label: '500m' },
    { value: '3', label: '1000m' },
  ];

  const handleSearch = () => {
    // 1. Get GPS Location
    if (!navigator.geolocation) {
      setErrorMsg('お使いのブラウザは位置情報に対応していません。');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ lat: latitude, lng: longitude });
        fetchRestaurants(latitude, longitude);
      },
      (error) => {
        setLoading(false);
        setErrorMsg('位置情報の取得に失敗しました。位置情報の利用を許可してください。');
      }
    );
  };

  const fetchRestaurants = async (lat: number, lng: number) => {
    const apiKey = import.meta.env.VITE_HOTPEPPER_API_KEY;

    if (!apiKey || apiKey === 'ここにAPIキーを入力してください') {
      // API Key missing fall back to MOCK
      setTimeout(() => {
        setRestaurants(MOCK_DATA);
        setHasSearched(true);
        setLoading(false);
      }, 1000);
      return;
    }

    try {
      // Using Vite Proxy to bypass CORS natively in dev mode
      const params = new URLSearchParams({
        key: apiKey,
        lat: lat.toString(),
        lng: lng.toString(),
        range: searchRadius,
        format: 'json',
        count: '30', // Max results
      });

      if (activeFilter) {
        params.append('genre', activeFilter);
      }

      const response = await fetch(`/api/?${params.toString()}`);
      if (!response.ok) throw new Error('API Request Failed');

      const data = await response.json();
      
      if (data.results.error) {
        throw new Error(data.results.error[0].message);
      }

      setRestaurants(data.results.shop || []);
      setHasSearched(true);
    } catch (err: any) {
      setErrorMsg(err.message || '店舗の検索中にエラーが発生しました。');
      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasSearched && location) {
      fetchRestaurants(location.lat, location.lng);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchRadius, activeFilter]);

  return (
    <div className="container">
      <header className="header">
        <h1>
          <Utensils className="text-primary" size={24} color="#FF5A5F" />
          近くの飲食店
        </h1>
        <button className="btn-secondary" style={{ border: 'none', padding: '8px' }}>
          <MapPin size={20} />
        </button>
      </header>

      <div className="search-area animate-fade-in">
        <div style={{ display: 'flex', gap: '8px' }}>
          {radiusOptions.map(opt => (
            <button
              key={opt.value}
              className={`filter-chip ${searchRadius === opt.value ? 'active' : ''}`}
              onClick={() => setSearchRadius(opt.value)}
              style={{ flex: 1, textAlign: 'center', justifyContent: 'center' }}
            >
              半径{opt.label}以内
            </button>
          ))}
        </div>

        <div className="filters">
          {filters.map(filter => (
            <button
              key={filter.value}
              className={`filter-chip ${activeFilter === filter.value ? 'active' : ''}`}
              onClick={() => setActiveFilter(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <button className="search-button" onClick={handleSearch}>
          <Search size={20} />
          {hasSearched ? '現在地を更新して再検索' : '現在地から探す'}
        </button>
      </div>

      {errorMsg && (
        <div style={{ color: 'red', textAlign: 'center', padding: '20px' }} className="animate-fade-in">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="loading animate-fade-in">
          <Loader2 className="spinner" size={40} />
          <p>周辺の美味しいお店を探索中...</p>
        </div>
      ) : hasSearched && !errorMsg ? (
        <div className="restaurant-list">
          {restaurants.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '40px 0' }}>
              <p>条件に一致するお店が見つかりませんでした。</p>
            </div>
          ) : (
            restaurants.map((res, i) => (
              <div key={res.id} className={`card animate-fade-in delay-${(i % 3) + 1}`}>
                {res.photo?.pc?.l && (
                  <img src={res.photo.pc.l} alt={res.name} className="card-image" loading="lazy" />
                )}
                <div className="card-content">
                  <div className="card-header">
                    <div>
                      <h3 className="card-title">{res.name}</h3>
                      <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{res.name_kana}</p>
                    </div>
                  </div>

                  <p className="card-catch">{res.catch}</p>

                  <div className="card-meta">
                    <div className="meta-item">
                      <Clock className="meta-icon" />
                      <span>{res.budget?.average || '予算情報なし'}</span>
                    </div>
                    <div className="meta-item">
                      <MapPin className="meta-icon" />
                      <span>{res.access}</span>
                    </div>
                  </div>

                  <div className="card-tags">
                    <span className="tag">{res.genre?.name || 'ジャンル不明'}</span>
                    {res.private_room && res.private_room.includes('あり') && (
                      <span className="tag"><Users size={10} style={{display:'inline', marginRight: '4px'}}/>個室</span>
                    )}
                    {res.wifi && res.wifi.includes('あり') && (
                      <span className="tag"><Wifi size={10} style={{display:'inline', marginRight: '4px'}}/>Wi-Fi</span>
                    )}
                    {res.card && res.card.includes('利用可') && (
                      <span className="tag"><CreditCard size={10} style={{display:'inline', marginRight: '4px'}}/>カード可</span>
                    )}
                  </div>

                  <div className="card-actions">
                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(res.name + ' ' + res.address)}`} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                      <Navigation size={18} />
                      ルート案内
                    </a>
                    <a href={res.urls?.pc} target="_blank" rel="noopener noreferrer" className="btn-primary">
                      詳細・予約
                      <ExternalLink size={18} />
                    </a>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : !hasSearched && (
        <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-secondary)' }} className="animate-fade-in">
          <Utensils size={48} style={{ opacity: 0.2, margin: '0 auto 16px' }} />
          <p>ボタンを押して周辺のお店を探しましょう</p>
          {!import.meta.env.VITE_HOTPEPPER_API_KEY && (
            <p style={{ fontSize: '11px', marginTop: '12px', color: '#ff9800' }}>
              ※現在APIキーが未設定のため、ダミー機能モードです
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
