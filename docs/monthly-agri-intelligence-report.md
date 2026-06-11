# Monthly Agriculture Intelligence Report

Use this setup to generate a professional bilingual PDF for agriculture exam preparation.

## Coverage rule

The report uses a rolling six-month window ending on the configured report date.

Current setup:

- Start: 01 January 2026
- End: 09 June 2026
- Month-wise sections: January, February, March, April, May, June 2026

## Generate PDF

```powershell
python .codex-tools\build_monthly_agri_intelligence_report.py
```

Outputs:

- `Agri_Learning_Point_6_Month_Agriculture_Intelligence_Report.pdf`
- `.codex-tools/monthly_agri_report/monthly_agri_intelligence_report.html`
- `.codex-tools/monthly_agri_report/monthly_agri_intelligence_report_data.json`

## Source policy

Use official sources first:

- PIB for schemes, policy, government announcements
- IMD for weather, monsoon, rainfall, and climate bulletins
- ICAR for crop research, varieties, pest, and technology updates
- MOSPI and eSankhyiki for national statistics
- World Bank and FAOSTAT for reference agriculture indicators
- Data.gov.in only with an API key

Before publishing, manually verify every current-affairs fact against the official source URL or PDF.
