# AWS Serverless Static Website Hosting using Amazon S3 & CloudFront

![AWS](https://img.shields.io/badge/AWS-S3%20%7C%20CloudFront-orange)
![Project](https://img.shields.io/badge/Project-Static%20Website-blue)
![License](https://img.shields.io/badge/License-MIT-green)

## Project Overview

This project demonstrates how to host a static website on AWS using **Amazon S3** and **Amazon CloudFront**.

Amazon S3 is used to store the website files, while Amazon CloudFront acts as a Content Delivery Network (CDN) to deliver the website with low latency and high availability.

The project follows a serverless architecture, eliminating the need to manage web servers.

---

# Architecture

![Architecture](architecture.png)

---

# AWS Services Used

| Service | Purpose |
|----------|---------|
| Amazon S3 | Store static website files |
| Amazon CloudFront | Global content delivery using CDN |

---

# Project Architecture

```
                User
                  │
                  ▼
        Amazon CloudFront
                  │
                  ▼
            Amazon S3 Bucket
                  │
      HTML • CSS • JavaScript
```

---

# Features

- Static website hosting
- Global content delivery using CloudFront
- Low latency website access
- Scalable serverless architecture
- HTTPS support via CloudFront
- Cost-effective hosting solution

---

# Deployment Steps

1. Created an Amazon S3 bucket.
2. Uploaded website files (HTML, CSS, JavaScript).
3. Enabled Static Website Hosting.
4. Configured bucket policy for public read access.
5. Created a CloudFront distribution.
6. Configured the S3 bucket as the CloudFront origin.
7. Set `index.html` as the Default Root Object.
8. Deployed the CloudFront distribution.
9. Verified website accessibility using the CloudFront domain.

---

# Project Structure

```
aws-s3-cloudfront-static-website/
│
├── website/
├── screenshots/
├── architecture.png
├── README.md
└── LICENSE
```

---

# Screenshots

## Website Homepage

![Homepage](screenshots/01-homepage.png)

---

## Amazon S3 Bucket

![S3 Bucket](screenshots/02-s3-bucket.png)

---

## Static Website Hosting

![Static Website Hosting](screenshots/03-static-website-hosting.png)

---

## Bucket Policy

![Bucket Policy](screenshots/04-bucket-policy.png)

---

## CloudFront Distribution

![CloudFront Distribution](screenshots/05-cloudfront-distribution.png)

---

## CloudFront Origin

![CloudFront Origin](screenshots/06-cloudfront-origin.png)

---

## Website Hosted Using CloudFront

![CloudFront Website](screenshots/07-cloudfront-live-website.png)

---

# Learning Outcomes

Through this project, I learned:

- Amazon S3 Static Website Hosting
- CloudFront Distribution Configuration
- Bucket Policy Configuration
- Default Root Object Configuration
- Content Delivery Network (CDN)
- Serverless Web Hosting
- Troubleshooting AWS configuration issues

---

# Future Improvements

- Add a custom domain using Route 53
- Configure SSL/TLS with AWS Certificate Manager (ACM)
- Use Origin Access Control (OAC) to keep the S3 bucket private
- Automate deployment using Terraform

---

# Author

**Prashant Jagtap**

- GitHub: https://github.com/prashanttt04
- LinkedIn: https://www.linkedin.com/in/prashant-jagtap-aa6659334/

---

## License

This project is licensed under the MIT License.
