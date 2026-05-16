# Bravo Queue AI — Çoxfilial Kassa Monitorinqi

Real-time kamera AI ilə Bravo Supermarketin **144 filialında** kassa növbələrini izləyən və operatoru proaktiv xəbərdar edən sistem.

> "Doğru Seçim — Bravo"  
> Dark green · bright green · white

## Memarlıq

```
┌─────────────────┐    queue_count       ┌──────────────────┐    Socket.io     ┌──────────────┐
│  YOLOv8 (RTSP)  │ ──── HTTP POST ────▶ │  Node.js Backend │ ───── push ────▶ │  Dashboard   │
│  ai-service/    │    store_occupancy   │  Express + IO    │                  │  Next.js 14  │
└─────────────────┘                      │  144 branches    │                  └──────────────┘
                                         │  JSON persist    │                          │
                                         └──────────────────┘                          ▼
                                                   ▲                            ┌──────────────┐
                                                   └─────────── REST ────────── │  /admin CRUD │
                                                                                └──────────────┘
```

## Əsas məntiq

**Bağlı kassada müştəri yığılmır** — müştəri görür ki, kassa bağlıdır, başqasına gedir. Buna görə:

- Bağlı kassanın `queue_count` həmişə **0**-dır
- Sistem **mağazadakı ümumi insan sayını** (`store_occupancy`) izləyir
- Açıq kassaların orta yükü ↑ VƏ ya store occupancy ↑ → `recommend_open` alerti
- 5 dəq sonra proqnoz pisdirsə → `forecast_open` alerti
- Operator manual olaraq "Aç və kassir çağır" düyməsinə basır → kassir çağırılır

## Alert səviyyələri

| Səviyyə | Şərt | Səs | Görünüş |
|---|---|---|---|
| `recommend_open` | açıq kassada orta ≥4 nəfər **və ya** mağazada ≥50 müştəri **və** bağlı kassa var | yox | amber "Kassa aç!" |
| `forecast_open` | 5 dəqiqəyə proqnoz ≥45, delta ≥8 | yox | bravo green "Proqnoz" |
| `manual` | operator düyməni basır | **bip** | qırmızı pop-up |

## Çalışdırma

```bash
# Backend
cd backend && npm install && npm run dev          # :4000

# Frontend
cd frontend && npm install && npm run dev         # :3001

# (Opsional) Python AI feeder
cd ai-service && pip install -r requirements.txt
python ai_service.py --rtsp rtsp://... --branch <id> --kassa <id>
```

İlk çalışmada `backend/data/store.json` yaradılır və **144 mock filial** seed olunur (20 Azərbaycan şəhəri, 3–8 kassa, 2-N işçi, smenalar).

## Səhifələr

- **`/`** — Dashboard: filial seçici · store occupancy gauge · kassalar grid · live chart · alertlər
- **`/admin`** — CRUD: filial · kassa (status + işçi təyini) · işçi (smen)

## API

| Method | Endpoint | Təyinat |
|---|---|---|
| GET | `/api/state` | Snapshot (aktiv filial + branchesIndex + alertlər) |
| GET/POST | `/api/branches` | Filiallar siyahısı / yeni filial |
| PUT/DELETE | `/api/branches/:id` | Filial redaktə / sil |
| POST | `/api/branches/:id/activate` | Aktiv filial seç |
| POST | `/api/branches/:bid/kassalar` | Kassa əlavə et |
| PUT/DELETE | `/api/branches/:bid/kassalar/:kid` | Kassa redaktə / sil |
| GET/POST/PUT/DELETE | `/api/employees` | İşçilərin idarəsi |
| POST | `/api/open-and-call` | Bağlı kassanı aç + kassir çağır |
| POST | `/api/signal/activate` | Manual siqnal |
| POST | `/api/queue_count` | AI-dən növbə sayı (`{branchId, kassaId, count}`) |
| POST | `/api/store_occupancy` | AI-dən mağaza sıxlığı (`{branchId, count}`) |

## Texnologiyalar

Node.js · Express · Socket.io · Next.js 14 · Tailwind · Recharts · Python · Ultralytics YOLOv8 · OpenCV
