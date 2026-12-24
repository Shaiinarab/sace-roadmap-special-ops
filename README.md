# Special Ops Roadmap · نقشه‌راه عملیات ویژه

نقشه‌راه مستقل **SACE (انجمن علمی مهندسی کامپیوتر)** برای کل زنجیره عملیات: از DevOps و
CI/CD تا کانتینر، SRE/observability (SAE)، و بعد MLOps، LLMOps، AIOps و AgentOps.

این مسیر یک موضوع واحد دارد: **سیستمی که ساخته‌ای را چطور بارها و بارها، امن و قابل پایش،
اجرا کنی.** هر مرحله یک خروجی قابل نشان دادن دارد و همه‌چیز اول در محیط آزمایشگاهی (lab)
انجام می‌شود.

سایت زنده: <https://shaiinarab.github.io/sace-roadmap-special-ops/>

## زنجیره مسیر

| مرحله | موضوع | خروجی قابل نشان دادن | سطح ورود |
|---|---|---|---|
| ۰۰ | Git و زمین بازی | اولین commit و pull request قابل مرور | مبتدی |
| ۰۱ | CI/CD و DevOps | pipeline خودکار با rollback نوشته‌شده | مبتدی تا میانی |
| ۰۲ | کانتینر و محیط اجرا | سرویس کوچک در Docker با healthcheck | میانی |
| ۰۳ | SRE و Observability (SAE) | داشبورد + runbook یک incident فرضی | میانی تا پیشرفته |
| ۰۴ | MLOps | مدل ثبت‌شده با گزارش drift | پیشرفته |
| ۰۵ | LLMOps | endpoint با eval و سقف هزینه lab | پیشرفته |
| ۰۶ | AIOps و AgentOps | agent زیر نظر انسان با trace کامل | پیشرفته |
| ۹۹ | پروژه پایانی | خط کامل commit تا عملیات + گزارش incident | پیشرفته |

## قانون‌های کار

- **lab اول، همیشه:** هر pipeline و deploy اول روی محیط آزمایشی disposable.
- **هیچ secret واقعی در repo نیست؛** برای تمرین از مقدار نمونه و متغیر محیطی محلی استفاده می‌شود.
- **rollback قبل از deploy:** اگر راه برگشت را نمی‌دانی، release نکرده‌ای.
- **انسان در حلقه:** automation و agent روی action برگشت‌ناپذیر بدون تایید اجرا نمی‌شوند.
- **هزینه را ببین:** سقف هزینه lab برای jobها و درخواست‌های مدل از روز اول فعال است.

## ساختار مخزن

- `index.html` — سایت تک‌فایل فارسی (بدون build)
- `.github/workflows/pages.yml` — انتشار خودکار روی GitHub Pages

## مسیرهای خواهر

- [Linux Roadmap](https://shaiinarab.github.io/sace-roadmap-linux/) — مالک ماشین
- [Windows Roadmap](https://shaiinarab.github.io/sace-roadmap-windows/) — اکوسیستم مایکروسافت
- [Networking Roadmap](https://shaiinarab.github.io/sace-roadmap-networking/) — شبکه و زیرساخت
- [SACE Hub](https://shaiinarab.github.io/sace-hub/) — درگاه همه مسیرها

## وضعیت

مسیر مستقل انجمن SACE؛ پیشنهادها و زمان‌بندی اجرایی نیازمند تایید مسوولان فعلی انجمن است.
SACE نماینده موسسه آموزش عالی زند شیراز یا نهاد آموزشی دیگری نیست.

## یادگیری در عصر هوش مصنوعی

- `AI-LEARNING.md` — راهنمای یادگیری با هوش مصنوعی به عنوان معلم و منتقد، نه ماشین جواب.
- `wants/README.md` — کارهای باز پژوهشی و محتوایی؛ هر دستیار هوش مصنوعی با دسترسی وب می‌تواند آن‌ها را پر کند.
- `wants/wants.json` — همان کارها به شکل ماشین‌خوان.
- `llms.txt` — نقشه کوتاه سایت برای دستیارهای هوش مصنوعی.
