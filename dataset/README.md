# Dataset Documentation — CampusIQ 2.0

## Provenance & Disclosure

> **Important:** The dataset `campus_placement_synthetic.csv` included in this
> repository is a **clearly labelled synthetic demonstration dataset** generated
> programmatically by `ml/generate_dataset.py` for development, testing, and
> educational demonstration. It does **NOT** represent real student records,
> real university placement outcomes, or real company hiring offers.

## Real-World Dataset Replacement

You can replace `campus_placement_synthetic.csv` with a documented, legally
usable real-world campus placement dataset that conforms to the column schema
defined in `dataset_template.csv` and `ml/schema.py`, then re-run:

```bash
python -m ml.train --dataset path/to/your_dataset.csv
```

The training pipeline automatically re-fits preprocessing, compares all three
regression algorithms with cross-validation, regenerates evaluation metrics and
offline plots in `reports/`, and saves the updated pipeline to `trained_models/`.

## Schema

| Column | Type | Valid Range / Values | Description |
| --- | --- | --- | --- |
| `tenth_percentage` | float | 0 – 100 | 10th-grade percentage |
| `twelfth_percentage` | float | 0 – 100 | 12th-grade percentage |
| `cgpa` | float | 0 – 10 | Undergraduate CGPA (10-point scale) |
| `branch` | category | CSE, IT, ECE, EEE, Mechanical, Civil, AI/DS, Chemical | Engineering branch |
| `graduation_year` | int | 2020 – 2032 | Expected/actual graduation year |
| `programming_score` | float | 0 – 100 | Core programming languages proficiency |
| `dsa_score` | float | 0 – 100 | Data Structures & Algorithms proficiency |
| `db_score` | float | 0 – 100 | Database & SQL proficiency |
| `web_dev_score` | float | 0 – 100 | Web development proficiency |
| `ai_ml_score` | float | 0 – 100 | AI/ML & data science proficiency |
| `projects_count` | int | 0 – 25 | Number of completed technical projects |
| `certifications_count` | int | 0 – 25 | Number of relevant certifications |
| `internship_count` | int | 0 – 10 | Number of completed internships |
| `internship_duration_months` | float | 0 – 36 | Total cumulative internship months |
| `aptitude_score` | float | 0 – 100 | Aptitude test score |
| `communication_score` | float | 0 – 100 | Communication & soft skills score |
| `extracurricular_score` | float | 0 – 100 | Extracurricular & leadership score |
| `package_lpa` | float | > 0 | **Target:** Annual package in INR LPA |
