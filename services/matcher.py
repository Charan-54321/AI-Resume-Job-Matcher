
import re

# Common technical skills to check in resumes and job descriptions.
SKILLS = [
    "Java",
    "Python",
    "C",
    "C++",
    "JavaScript",
    "HTML",
    "CSS",
    "React",
    "Node.js",
    "Express.js",
    "Spring Boot",
    "SQL",
    "MySQL",
    "MongoDB",
    "REST API",
    "Git",
    "GitHub",
    "Data Structures",
    "Algorithms",
    "OOP",
    "Machine Learning",
    "Artificial Intelligence",
    "AWS",
    "Azure",
    "Docker",
    "Linux",
    "FastAPI",
    "Flask",
    "Django",
    "Communication",
]


def find_skills(text: str) -> list[str]:
    """Find recognized skills in a text."""
    found = []
    normalized_text = text.lower()

    for skill in SKILLS:
        pattern = r"(?<!\w)" + re.escape(skill.lower()) + r"(?!\w)"

        if re.search(pattern, normalized_text):
            found.append(skill)

    return found


def match_resume(resume_text: str, job_description: str) -> dict:
    """Compare resume skills against skills found in a job description."""
    if not resume_text.strip():
        raise ValueError("Resume text cannot be empty.")

    if not job_description.strip():
        raise ValueError("Job description cannot be empty.")

    resume_skills = set(find_skills(resume_text))
    required_skills = set(find_skills(job_description))

    matched_skills = sorted(resume_skills & required_skills)
    missing_skills = sorted(required_skills - resume_skills)

    if not required_skills:
        score = 0
        recommendation = (
            "No recognized technical skills found in the job description."
        )
    else:
        score = round(
            len(matched_skills) / len(required_skills) * 100
        )

        if score >= 75:
            recommendation = "Strong skill match"
        elif score >= 50:
            recommendation = "Moderate skill match"
        else:
            recommendation = "Needs improvement"

    return {
        "match_score": score,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "resume_skills": sorted(resume_skills),
        "required_skills": sorted(required_skills),
        "recommendation": recommendation,
    }
