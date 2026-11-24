# Project Explained Simply: Hosting a Website on AWS S3 + CloudFront

This guide explains the project in everyday language, so you can explain it to anyone: a friend, a manager or an interviewer. The last section has interview questions with sample answers.

---

## 1. The project in one sentence

> I put a website's files in **Amazon S3** (online storage) and used **Amazon CloudFront** (a worldwide delivery network) to show that website to anyone, quickly and securely, **without running any server**.

---

## 2. A simple analogy: the bakery

Think of the website as **bread**.

| Real world | This project |
|---|---|
| The **central warehouse** where the bread is stored | **Amazon S3 bucket** – stores `index.html`, `style.css`, `script.js` |
| **Local shops** in every city that keep fresh copies | **CloudFront edge locations** – keep copies of the website close to users |
| A **customer** buying bread from the nearest shop | A **user** opening the website in a browser |
| The shop only calls the warehouse when it runs out | CloudFront only asks S3 when it doesn't already have a copy (a "cache miss") |

Result: customers get bread fast because they don't have to travel to the warehouse.

---

## 3. What are these services?

### Amazon S3 (Simple Storage Service)
- Online storage for files, like Google Drive for developers.
- Files are called **objects**, and folders at the top level are called **buckets**.
- Very cheap and very reliable (AWS designs it for 99.999999999% durability).
- It can serve files over the internet if you allow it.

### Amazon CloudFront
- A **CDN (Content Delivery Network)**: a network of hundreds of servers ("edge locations") around the world.
- It keeps **copies (cache)** of your files near your users.
- Gives you **HTTPS** (the padlock) for free on its `*.cloudfront.net` domain.
- Reduces load on S3 and makes the site faster.

### What is a "static" website?
A static website is made only of files that are the **same for every visitor**: HTML, CSS, JavaScript and images. No database or server code (like PHP, Java or Node.js) runs on the server. All the interactivity (like the booking popup) runs **inside the user's browser**.

### What does "serverless" mean here?
There are still servers, but **AWS manages them**. I never create a virtual machine, install Nginx/Apache, apply security patches or worry about traffic spikes.

---

## 4. Big-picture architecture

```mermaid
flowchart LR
    A[👤 User] -->|Step 1: Types the website URL| B[🌍 CloudFront<br/>nearest edge location]
    B -->|Step 2: Has a copy? Send it| A
    B -->|Step 3: No copy? Ask S3| C[🪣 S3 bucket<br/>Mumbai region]
    C -->|Step 4: Returns the files| B
    B -->|Step 5: Saves a copy + sends to user| A
```

**Files stored in the bucket:**
- `index.html` – the structure and content of the page
- `style.css` – colours, fonts and layout
- `script.js` – the booking popup and smooth scrolling

---

## 5. What happens when someone opens the website?

```mermaid
flowchart TD
    Start([User opens https://xxxx.cloudfront.net]) --> DNS[DNS sends the user to the<br/>nearest CloudFront edge location]
    DNS --> Root{Did the user ask for '/'?}
    Root -->|Yes| Default[CloudFront uses the<br/>Default Root Object: index.html]
    Root -->|No| Cache
    Default --> Cache{Is the file already<br/>cached at this edge?}
    Cache -->|Yes - Cache HIT| Fast[Send the file immediately ⚡]
    Cache -->|No - Cache MISS| S3[CloudFront fetches the<br/>file from the S3 bucket]
    S3 --> Policy{Does the bucket policy<br/>allow reading it?}
    Policy -->|Yes| Store[CloudFront stores a copy<br/>and sends it to the user]
    Policy -->|No| Err[403 Access Denied]
    Fast --> Browser[Browser then requests<br/>style.css, script.js, images]
    Store --> Browser
    Browser --> Done([Website shown on screen ✅])
```

**In plain words:**
1. The user types the CloudFront address.
2. The internet routes them to the CloudFront location closest to them.
3. If that location already has the page, it sends it straight away (fast).
4. If not, it fetches it once from S3, keeps a copy, and sends it.
5. The next user in that area gets the saved copy, which is even faster.

---

## 6. How I built it (step by step)

```mermaid
flowchart TD
    S1[Step 1: Built the website<br/>HTML + CSS + JS] --> S2[Step 2: Created an S3 bucket<br/>static-bucket-project-01]
    S2 --> S3[Step 3: Turned off 'Block all public access']
    S3 --> S4[Step 4: Uploaded index.html,<br/>style.css, script.js]
    S4 --> S5[Step 5: Added a bucket policy<br/>allowing public read: s3:GetObject]
    S5 --> S6[Step 6: Enabled Static Website Hosting<br/>to test the bucket directly]
    S6 --> S7[Step 7: Created a CloudFront distribution<br/>with the S3 bucket as origin]
    S7 --> S8[Step 8: Set Default Root Object = index.html]
    S8 --> S9[Step 9: Waited for status 'Deployed']
    S9 --> S10[Step 10: Opened the cloudfront.net URL ✅]
```

### The bucket policy, explained line by line

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::static-bucket-project-01/*"
    }
  ]
}
```

| Line | Meaning in plain English |
|---|---|
| `"Version": "2012-10-17"` | The policy language version (always this date; it is not today's date) |
| `"Effect": "Allow"` | We are **giving** permission |
| `"Principal": "*"` | To **everyone** on the internet |
| `"Action": "s3:GetObject"` | Only to **read/download** files. Not upload, not delete |
| `"Resource": ".../*"` | For **every file** inside this bucket |

### Why "Default Root Object" matters
When someone visits `https://xxxx.cloudfront.net/` they didn't ask for any file. Setting the default root object to `index.html` tells CloudFront: "if nobody names a file, show `index.html`". Without it, the user gets an error.

---

## 7. How the website itself works

```mermaid
flowchart TD
    Load[Page loads] --> Nav[Sticky navbar:<br/>Home · Services · Gallery · Contact]
    Nav -->|Click a link| Scroll[script.js smoothly scrolls<br/>to that section]
    Nav -->|Click 'Book Appointment'| Open[script.js shows the booking popup]
    Open --> Fill[User fills name, email,<br/>service and date]
    Fill --> Valid{All fields filled?}
    Valid -->|No| Warn[Browser asks to fill<br/>the missing field]
    Valid -->|Yes| Confirm[Button shows 'Booking Confirmed...'<br/>then a thank-you alert]
    Confirm --> Close[Popup closes and form resets]
    Open -->|Click X or outside| Close
```

> Note: because this is a static site, the booking form does **not** send data anywhere. It is a front-end demo. A real version would need a backend (for example API Gateway + Lambda + DynamoDB).

---

## 8. Why this design is good

| Benefit | Why |
|---|---|
| **Cheap** | You pay only for storage and data transfer. A small site costs a few cents a month, often covered by the AWS Free Tier |
| **Fast** | Files are served from the edge location nearest the user |
| **Secure connection** | CloudFront gives HTTPS automatically |
| **Scales automatically** | 10 visitors or 1 million: no change needed |
| **Highly available** | S3 and CloudFront are managed, redundant services |
| **No maintenance** | No servers to patch, update or restart |

### Old way vs this way

```mermaid
flowchart LR
    subgraph Old["Traditional hosting"]
        U1[User] --> EC2[One web server<br/>EC2 + Nginx]
        EC2 --> D1[You patch, monitor,<br/>scale and pay 24/7]
    end
    subgraph New["This project"]
        U2[User] --> CF2[CloudFront<br/>global edges]
        CF2 --> S32[S3 bucket]
        S32 --> D2[AWS manages it,<br/>pay per use]
    end
```

---

## 9. Limitations and how I'd improve it

| Current limitation | Improvement |
|---|---|
| The S3 bucket is **public**, so people can skip CloudFront and read S3 directly | Use **Origin Access Control (OAC)**: keep the bucket private and allow only CloudFront to read it |
| URL is a random `xxxx.cloudfront.net` | Add a **custom domain** with **Route 53** + free SSL certificate from **ACM** (must be in `us-east-1` for CloudFront) |
| Updates are uploaded by hand | **CI/CD** with GitHub Actions: on every push, run `aws s3 sync` and a CloudFront **invalidation** |
| Setup was clicked in the console | **Terraform / CloudFormation** to create everything from code |
| Booking form doesn't save data | Add **API Gateway + Lambda + DynamoDB** |
| Nav links are hidden on mobile | Add a hamburger menu |

### The improved, production-style architecture

```mermaid
flowchart LR
    U[User] --> R53[Route 53<br/>www.mysalon.com]
    R53 --> CF[CloudFront<br/>+ ACM certificate<br/>+ optional AWS WAF]
    CF -->|OAC: only CloudFront<br/>can read| S3[(Private S3 bucket)]
    GH[GitHub push] --> GA[GitHub Actions]
    GA -->|aws s3 sync| S3
    GA -->|invalidate cache| CF
```

---

## 10. How to explain it in 30 seconds

> "I hosted a salon website on AWS without any servers. The HTML, CSS and JavaScript files live in an S3 bucket. In front of it I put CloudFront, which is Amazon's CDN. It copies the website to locations all around the world, so users load it from the nearest one. That makes it fast, gives it HTTPS, and it scales automatically. I'm only billed for what's used, so it costs almost nothing. My next step is to make the bucket private with Origin Access Control and add a custom domain with Route 53."

---

## 11. Interview Questions & Answers

### Basics

**Q1. What is this project about?**
I deployed a static website using Amazon S3 for storage and Amazon CloudFront as a CDN, so it is fast, served over HTTPS, highly available and requires no server management.

**Q2. What is a static website? Can S3 run PHP, Node.js or Python?**
A static website is made of fixed files (HTML, CSS, JS, images) that are the same for every user. S3 only stores and returns files. It **cannot run server-side code**. Any logic must run in the browser (JavaScript) or in another service such as Lambda.

**Q3. What is Amazon S3?**
Object storage. Data is stored as objects inside buckets. It is designed for 11 nines (99.999999999%) of durability, and it's cheap and practically unlimited in size.

**Q4. What is CloudFront and what is a CDN?**
A CDN is a network of servers spread around the world that cache content close to users. CloudFront is AWS's CDN. It reduces latency, offloads traffic from the origin, provides HTTPS and integrates with AWS WAF and Shield for security.

**Q5. What is an origin? What is an edge location?**
The **origin** is where the original files live (here, the S3 bucket). An **edge location** is a CloudFront data centre near users that stores cached copies.

**Q6. Why use CloudFront at all? Why not just use the S3 website URL?**
- The S3 website endpoint supports **HTTP only**, not HTTPS. CloudFront adds HTTPS.
- Faster for global users due to caching at the edge.
- Lower S3 request cost and lower data-transfer cost.
- Lets you keep the bucket private (with OAC), attach a custom domain + SSL, and add WAF.

### Configuration

**Q7. What is a bucket policy? Explain yours.**
A JSON, resource-based policy attached to the bucket. Mine allows `"Principal": "*"` (anyone) to perform `s3:GetObject` (read only) on `arn:aws:s3:::static-bucket-project-01/*` (all objects). It does not allow uploading, deleting or listing.

**Q8. What is "Block Public Access" and why did you turn it off?**
It's an account- and bucket-level safety switch that overrides any policy making the bucket public. My bucket policy grants public read access, so I had to turn it off for the policy to take effect. In production I'd keep it **on** and use OAC instead.

**Q9. What is the Default Root Object?**
The file CloudFront returns when the request is for the root URL (`/`). I set it to `index.html`. It only applies to the root, not to subfolders.

**Q10. What is the difference between the S3 REST endpoint and the S3 website endpoint as a CloudFront origin?**

| | REST endpoint<br/>`bucket.s3.region.amazonaws.com` | Website endpoint<br/>`bucket.s3-website-region.amazonaws.com` |
|---|---|---|
| Supports OAC (private bucket) | ✅ Yes | ❌ No, bucket must be public |
| Index document in subfolders (`/about/` → `/about/index.html`) | ❌ No | ✅ Yes |
| S3 redirects / custom error document | ❌ No | ✅ Yes |
| HTTPS between CloudFront and S3 | ✅ Yes | ❌ HTTP only |

My distribution uses the **REST endpoint**, which is the one that supports OAC, so it's ready for that security upgrade.

**Q11. What is OAC (Origin Access Control)? How is it different from OAI?**
OAC lets CloudFront sign its requests to S3 so the bucket can stay **completely private**. The bucket policy then allows only `cloudfront.amazonaws.com` with a condition on your distribution's ARN. OAI (Origin Access Identity) is the older method. OAC is now recommended because it supports SSE-KMS encryption, all regions and more HTTP methods.

### Caching & updates

**Q12. You updated `index.html` in S3, but users still see the old page. Why? How do you fix it?**
CloudFront is serving the **cached** copy until its TTL (time to live) expires (default 24 hours). Fixes:
- Create an **invalidation** (`/*` or `/index.html`).
- Use **versioned file names** (e.g. `style.v2.css`) so new files are new cache keys.
- Set shorter `Cache-Control` headers for HTML.

**Q13. What is a cache hit and a cache miss?**
**Hit:** the edge already has the file and returns it immediately. **Miss:** the edge doesn't have it (or it expired), so it fetches from the origin, stores it and returns it. You can see this in the `X-Cache` response header (`Hit from cloudfront` / `Miss from cloudfront`).

**Q14. What is TTL?**
Time To Live: how long CloudFront keeps a file before checking the origin again. Controlled by the cache policy (min/default/max TTL) and the origin's `Cache-Control` headers.

**Q15. Do invalidations cost money?**
The first 1,000 invalidation paths per month are free. A wildcard like `/*` counts as one path.

### Troubleshooting

**Q16. You get `403 Access Denied` from CloudFront. What do you check?**
1. Bucket policy allows `s3:GetObject` (or the OAC policy is correct).
2. Block Public Access isn't blocking the public policy (if not using OAC).
3. The file name and path are correct (S3 is **case-sensitive**). With a REST origin, S3 returns 403 instead of 404 for missing files when the caller can't list the bucket.
4. Default root object is set.
5. If using KMS encryption, CloudFront has permission to decrypt.

**Q17. The CloudFront URL shows an XML error instead of the page. Why?**
Usually the **default root object isn't set**, so `/` is passed to S3, which has no object with an empty key.

**Q18. The page loads but without styling. What's wrong?**
`style.css` wasn't uploaded, was uploaded into a different folder, or has the wrong `Content-Type`. Check the paths in `index.html` match the object keys in S3.

**Q19. Why did my changes not show up right after creating the distribution?**
A new distribution takes a few minutes to deploy to all edge locations. Wait until the status is **Deployed**.

### Cost, security & scaling

**Q20. How much does this cost?**
Very little. S3 charges per GB stored and per request. CloudFront charges per GB transferred and per request, with a generous always-free tier (1 TB data out and 10 million requests per month). A small portfolio site is usually free or a few cents.

**Q21. How does this scale for a traffic spike?**
Automatically. CloudFront and S3 are managed services built for massive scale. Most requests are served from the cache, so S3 sees very little load.

**Q22. How would you secure this for production?**
- Private bucket + **OAC**; keep Block Public Access **on**
- **Redirect HTTP to HTTPS**, TLS 1.2+
- Custom domain + **ACM** certificate
- **AWS WAF** on the distribution for bot/attack protection
- Security response headers (HSTS, CSP) using a CloudFront **response headers policy**
- S3 **versioning** to roll back bad uploads
- CloudFront / S3 **access logs** for auditing

**Q23. How would you add a custom domain?**
1. Register or host the domain in **Route 53**.
2. Request a public certificate in **ACM in `us-east-1`** (CloudFront requires that region) and validate it with DNS.
3. Add the domain as an **alternate domain name (CNAME)** on the distribution and attach the certificate.
4. Create a Route 53 **alias A/AAAA record** pointing to the distribution.

**Q24. How would you automate deployment?**
A GitHub Actions workflow that, on every push to `main`, authenticates to AWS (ideally via **OIDC**, so no stored keys), runs `aws s3 sync ./ s3://bucket --delete`, then `aws cloudfront create-invalidation --paths "/*"`. The infrastructure itself can be created with **Terraform**.

**Q25. How would you make the booking form actually work?**
Keep the site static, and add a small serverless backend: the form sends a `fetch()` POST to **API Gateway**, which triggers a **Lambda** function that saves the booking in **DynamoDB** and sends a confirmation email with **SES**.

### Scenario / reflection

**Q26. What challenges did you face?**
(Adapt to your experience.) Common ones in this project:
- `403 Access Denied` until the bucket policy was saved and Block Public Access was turned off.
- An XML error on the root URL until **Default Root Object** was set to `index.html`.
- Seeing old content after an update, which taught me about **cache invalidation**.

**Q27. When would you NOT use S3 + CloudFront?**
When the site needs server-side rendering, user sessions with server logic, or a database queried on every page. Then use something like ECS/EKS, Lambda behind API Gateway, or Amplify with SSR.

**Q28. What did you learn?**
How object storage and CDNs work together, IAM resource policies, caching behaviour and invalidations, the difference between S3 endpoints, and how serverless hosting cuts cost and operations work.

---

## 12. Quick glossary

| Term | Simple meaning |
|---|---|
| **Bucket** | A top-level container (like a drive) in S3 |
| **Object** | A file stored in S3 |
| **CDN** | Network of servers worldwide that keep copies of content near users |
| **Edge location** | One of those nearby CloudFront servers |
| **Origin** | Where the original files live (the S3 bucket) |
| **Cache** | A saved copy for quick reuse |
| **TTL** | How long a cached copy is kept |
| **Invalidation** | Telling CloudFront to throw away cached copies |
| **Bucket policy** | JSON rules for who can do what with the bucket |
| **OAC** | Lets only CloudFront read a private bucket |
| **ACM** | AWS service that gives free SSL/TLS certificates |
| **Route 53** | AWS's DNS service (connects domain names to services) |
| **Serverless** | You don't manage servers; AWS does |
