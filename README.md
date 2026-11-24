# Static Website Hosting on AWS with Amazon S3 & CloudFront

![AWS](https://img.shields.io/badge/AWS-S3%20%7C%20CloudFront-orange)
![Type](https://img.shields.io/badge/Architecture-Serverless-blue)
![License](https://img.shields.io/badge/License-MIT-green)

A serverless deployment of **Luxe & Layer**, a responsive salon website built with plain HTML, CSS and JavaScript. The files are stored in **Amazon S3** and served worldwide over HTTPS through **Amazon CloudFront** (a CDN). There are no servers to run, patch or scale.

> New to the project? Read [EXPLANATION.md](EXPLANATION.md) for a plain-language walkthrough with flowcharts and interview questions.

---

## Architecture

![Architecture](architecture.png)

```mermaid
flowchart LR
    U[User's browser] -->|HTTPS request| CF[Amazon CloudFront<br/>edge location]
    CF -->|cache hit| U
    CF -->|cache miss| S3[(Amazon S3 bucket<br/>static-bucket-project-01<br/>ap-south-1)]
    S3 -->|index.html, style.css, script.js| CF
```

| Service | Role in this project |
|---|---|
| **Amazon S3** | Stores the website files (`index.html`, `style.css`, `script.js`) |
| **Amazon CloudFront** | CDN that caches the files at edge locations, serves them over HTTPS and gives the site its public URL (`*.cloudfront.net`) |

---

## The Website

| Feature | How it works |
|---|---|
| Sticky navigation bar | CSS `position: sticky` |
| Hero banner, services grid, image gallery | CSS Grid / Flexbox, images from Unsplash |
| Gallery hover effect | Images turn from grayscale to colour on hover |
| "Book Appointment" popup | `script.js` shows/hides a modal |
| Booking form | Validates required fields and shows a confirmation (front-end only; no data is sent to a server) |
| Smooth scrolling | `scrollIntoView({ behavior: 'smooth' })` on nav links |
| Responsive layout | Media query at 768px collapses the gallery to 2 columns and hides the nav links |

---

## Project Structure

```
aws-s3-cloudfront-static-website/
├── index.html          # Page markup
├── style.css           # Styling and responsive layout
├── script.js           # Booking modal, form handling, smooth scroll
├── architecture.png    # Architecture diagram
├── screenshots/        # AWS console and live-site screenshots
├── README.md           # This file
└── EXPLANATION.md      # Beginner-friendly explanation + interview Q&A
```

---

## Run Locally

No build step is needed. Either:

- open `index.html` directly in a browser, or
- use the VS Code **Live Server** extension (configured for port `5501` in `.vscode/settings.json`), or
- run `python -m http.server 8000` in this folder and open http://localhost:8000.

---

## Deployment Steps

### 1. Create the S3 bucket
1. Open **S3 → Create bucket**, name it (e.g. `static-bucket-project-01`) and pick a region (`ap-south-1` was used here).
2. Untick **Block all public access** (required for the public bucket policy below).
3. Upload `index.html`, `style.css` and `script.js` to the root of the bucket.

### 2. Allow public read access (bucket policy)
**Permissions → Bucket policy:**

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

### 3. (Optional) Enable Static Website Hosting
**Properties → Static website hosting → Enable**, index document `index.html`. This gives a plain-HTTP S3 website URL you can use to test the bucket directly.

### 4. Create the CloudFront distribution
1. **CloudFront → Create distribution.**
2. **Origin domain:** select the bucket (`static-bucket-project-01.s3.ap-south-1.amazonaws.com`).
3. **Viewer protocol policy:** *Redirect HTTP to HTTPS*.
4. **Default root object:** `index.html` (so `https://<domain>/` returns the home page).
5. Create the distribution and wait until its status is **Deployed** (a few minutes).

### 5. Test
Open the distribution domain, e.g. `https://dxxxxxxxxxxxx.cloudfront.net`.

### Updating the site
After uploading new files to S3, clear CloudFront's cache so users get the new version:

```bash
aws s3 sync . s3://static-bucket-project-01 --exclude "*" --include "*.html" --include "*.css" --include "*.js"
aws cloudfront create-invalidation --distribution-id <DISTRIBUTION_ID> --paths "/*"
```

### Cleaning up (avoid charges)
1. Disable, then delete the CloudFront distribution.
2. Empty the S3 bucket, then delete it.

---

## Screenshots

| | |
|---|---|
| **Website homepage**<br>![Homepage](screenshots/01-homepage.png) | **S3 bucket**<br>![S3 Bucket](screenshots/02-s3-bucket.png) |
| **Static website hosting**<br>![Static Website Hosting](screenshots/03-static-website-hosting.png) | **Bucket policy**<br>![Bucket Policy](screenshots/04-bucket-policy.png) |
| **CloudFront distribution**<br>![CloudFront Distribution](screenshots/05-cloudfront-distribution.png) | **CloudFront origin**<br>![CloudFront Origin](screenshots/06-cloudfront-origin.png) |
| **Live site on CloudFront**<br>![CloudFront Website](screenshots/07-cloudfront-live-website.png) | |

---

## Learning Outcomes

- Hosting static content on Amazon S3
- Writing an S3 bucket policy for public read access
- Creating and configuring a CloudFront distribution and origin
- Using a default root object
- How a CDN cache works (hits, misses, TTL, invalidations)
- Serverless hosting and its cost model

---

## Future Improvements

- **Make the bucket private** with CloudFront **Origin Access Control (OAC)** so files can only be read through CloudFront
- **Custom domain** with Route 53 and a free TLS certificate from AWS Certificate Manager (ACM, `us-east-1`)
- **Custom error page** (e.g. `404.html`) in CloudFront error pages
- **CI/CD** with GitHub Actions: sync to S3 and invalidate CloudFront on every push
- **Infrastructure as Code** with Terraform or CloudFormation
- **Mobile menu** (hamburger) — nav links are currently hidden below 768px
- **Real booking backend** with API Gateway + Lambda + DynamoDB, or a form service

---

## Author

**Prashant Jagtap**

- GitHub: https://github.com/prashanttt04
- LinkedIn: https://www.linkedin.com/in/prashant-jagtap-aa6659334/

## License

This project is licensed under the MIT License.
