# 📚 NoteSwap — University Notes Marketplace

A full-stack MERN marketplace for students to buy & sell university notes, past papers, and study guides.

---

## 🏗️ Architecture

```
note-swap/
├── client/                        # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/            # Navbar, NoteCard, Spinner, PrivateRoute
│   │   ├── pages/                 # Home, Login, Register, Notes, NoteDetail, Dashboard, Upload, Admin, Cart
│   │   ├── redux/
│   │   │   └── slices/            # authSlice, notesSlice, cartSlice
│   │   └── utils/api.js           # Axios instance
│   ├── Dockerfile
│   └── nginx.conf
│
├── server/                        # Express Backend
│   ├── config/                    # db.js, s3.js, passport.js, metrics.js
│   ├── controllers/               # auth, notes, payment, order, review, admin, user
│   ├── middleware/                # auth, upload (multer-s3), validate, errorHandler
│   ├── models/                    # User, Note, Order, Review
│   ├── routes/                    # auth, notes, payments, orders, reviews, admin, users
│   ├── utils/                     # generateToken, sendEmail, s3SignedUrl
│   └── Dockerfile
│
├── k8s/                           # Kubernetes manifests
│   ├── namespace.yaml
│   ├── backend-deployment.yaml
│   ├── frontend-deployment.yaml
│   ├── ingress.yaml               # NGINX Ingress + TLS
│   ├── hpa.yaml                   # Horizontal Pod Autoscaler
│   ├── configmap.yaml
│   └── secrets.yaml
│
├── monitoring/
│   ├── prometheus.yml
│   └── grafana/
│
├── .github/workflows/ci-cd.yml    # GitHub Actions CI/CD
└── docker-compose.yml
```

---

## 🚀 Quick Start (Local Dev)

### 1. Clone & Install
```bash
git clone https://github.com/yourorg/note-swap.git
cd note-swap
npm run install-all
```

### 2. Configure Environment
```bash
cp .env.example server/.env
# Edit server/.env with your credentials
```

### 3. Run with Docker Compose
```bash
docker-compose up -d
```

Or run without Docker:
```bash
npm run dev   # Starts both client (3000) and server (5000)
```

---

## 🌐 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | — | Register |
| POST | /api/auth/login | — | Login |
| GET | /api/auth/me | ✅ | Get current user |
| GET | /api/auth/google | — | Google OAuth |
| GET | /api/notes | — | Browse notes (filterable) |
| GET | /api/notes/:id | — | Get note details |
| POST | /api/notes | seller | Upload note |
| PUT | /api/notes/:id | seller | Edit note |
| DELETE | /api/notes/:id | seller | Delete note |
| POST | /api/payments/razorpay/:noteId | ✅ | Create Razorpay order |
| POST | /api/payments/razorpay/verify | ✅ | Verify payment |
| POST | /api/payments/stripe/:noteId | ✅ | Create Stripe session |
| GET | /api/payments/free/:noteId | ✅ | Free download |
| GET | /api/orders/my-orders | ✅ | My purchases |
| GET | /api/orders/my-sales | seller | My sales |
| GET | /api/orders/download/:id | ✅ | Get download URL |
| POST | /api/reviews/:noteId | ✅ | Add review |
| GET | /api/reviews/:noteId | — | Get reviews |
| GET | /api/admin/stats | admin | Platform stats |
| GET | /api/admin/notes/pending | admin | Pending notes |
| PUT | /api/admin/notes/:id/approve | admin | Approve note |
| PUT | /api/admin/notes/:id/reject | admin | Reject note |
| GET | /api/admin/users | admin | All users |
| PUT | /api/admin/users/:id/ban | admin | Ban user |

---

## 🐳 Docker Deployment

```bash
# Build and run all services
docker-compose up -d --build

# View logs
docker-compose logs -f backend

# Scale backend
docker-compose up -d --scale backend=3
```

Services:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001 (admin/admin123)

---

## ☸️ Kubernetes (EKS) Deployment

### Prerequisites
- AWS CLI configured
- `kubectl` installed
- EKS cluster created
- ECR repositories created

### Steps

```bash
# 1. Push images to ECR
aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin $ECR_REGISTRY
docker build -t $ECR_REGISTRY/noteswap-backend:latest ./server && docker push $_
docker build -t $ECR_REGISTRY/noteswap-frontend:latest ./client && docker push $_

# 2. Configure kubeconfig
aws eks update-kubeconfig --region ap-south-1 --name noteswap-cluster

# 3. Update image URLs in k8s/*.yaml (replace YOUR_ECR_REGISTRY)

# 4. Apply all manifests
kubectl apply -f k8s/

# 5. Check status
kubectl get all -n noteswap
```

### Install NGINX Ingress Controller
```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.2/deploy/static/provider/aws/deploy.yaml
```

### Install cert-manager (for TLS)
```bash
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml
```

---

## 🔐 GitHub Actions Secrets Required

| Secret | Description |
|--------|-------------|
| `AWS_ACCESS_KEY_ID` | AWS access key |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key |
| `AWS_ACCOUNT_ID` | AWS account ID |
| `MONGO_URI_TEST` | MongoDB URI for tests |
| `REACT_APP_API_URL` | Production API URL |
| `REACT_APP_RAZORPAY_KEY_ID` | Razorpay public key |
| `SLACK_WEBHOOK_URL` | (optional) Slack notifications |

---

## 📊 Monitoring

- **Prometheus**: scrapes `/metrics` from backend every 15s
- **Grafana**: dashboards at port 3001, pre-configured Prometheus datasource
- Metrics tracked: HTTP request duration, throughput, error rates

---

## 💡 Business Logic

- Platform takes **20% commission** on each sale
- Sellers receive **80%** credited to earnings
- PDFs stored privately on **AWS S3**; buyers get **signed URLs** (1-hour expiry)
- Notes require **admin approval** before going live
- Buyers must **purchase a note** before leaving a review

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Redux Toolkit, TailwindCSS, Axios |
| Backend | Node.js, Express, JWT, Passport, Multer-S3 |
| Database | MongoDB Atlas (Mongoose) |
| Payments | Razorpay + Stripe |
| Storage | AWS S3 (private signed URLs) |
| Auth | JWT + Google OAuth 2.0 |
| Container | Docker + Docker Compose |
| Orchestration | Kubernetes (EKS) + NGINX Ingress + HPA |
| CI/CD | GitHub Actions |
| Monitoring | Prometheus + Grafana |
