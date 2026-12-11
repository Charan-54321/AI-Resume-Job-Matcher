
const resumeFile = document.getElementById("resumeFile");
const fileLabel = document.getElementById("fileLabel");
const uploadButton = document.getElementById("uploadButton");
const uploadStatus = document.getElementById("uploadStatus");
const resumeText = document.getElementById("resumeText");

const jobDescription = document.getElementById("jobDescription");
const matchButton = document.getElementById("matchButton");
const matchStatus = document.getElementById("matchStatus");

const results = document.getElementById("results");


function showMessage(element, message, type = "") {
    element.textContent = message;
    element.className = "message";

    if (type) {
        element.classList.add(type);
    }
}


function renderSkills(containerId, skills, type = "neutral") {
    const container = document.getElementById(containerId);
    container.replaceChildren();

    if (!skills || skills.length === 0) {
        const empty = document.createElement("span");
        empty.className = "empty-message";
        empty.textContent = "No skills found.";
        container.appendChild(empty);
        return;
    }

    skills.forEach((skill) => {
        const tag = document.createElement("span");
        tag.className = `skill-tag ${type}`;
        tag.textContent = skill;
        container.appendChild(tag);
    });
}


// Display the selected PDF filename.
resumeFile.addEventListener("change", () => {
    const file = resumeFile.files[0];

    fileLabel.textContent = file
        ? file.name
        : "Choose your PDF resume";

    showMessage(uploadStatus, "");
});


// Upload the PDF and extract its text.
uploadButton.addEventListener("click", async () => {
    const file = resumeFile.files[0];

    if (!file) {
        showMessage(uploadStatus, "Please select a PDF resume.", "error");
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        showMessage(uploadStatus, "The PDF must be 5 MB or smaller.", "error");
        return;
    }

    if (
        file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
    ) {
        showMessage(uploadStatus, "Please select a PDF file.", "error");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    uploadButton.disabled = true;
    uploadButton.textContent = "Extracting text...";
    showMessage(uploadStatus, "Uploading and reading your resume...");

    try {
        const response = await fetch("/api/resumes/upload", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Resume upload failed.");
        }

        resumeText.value = data.extracted_text || "";

        showMessage(
            uploadStatus,
            `Resume extracted successfully! ${data.character_count} characters found.`,
            "success"
        );
    } catch (error) {
        showMessage(uploadStatus, error.message, "error");
    } finally {
        uploadButton.disabled = false;
        uploadButton.textContent = "Upload & Extract Text";
    }
});


// Compare the resume with the job description.
matchButton.addEventListener("click", async () => {
    const resume = resumeText.value.trim();
    const job = jobDescription.value.trim();

    if (!resume) {
        showMessage(
            matchStatus,
            "Upload a PDF or paste your resume text first.",
            "error"
        );
        return;
    }

    if (!job) {
        showMessage(
            matchStatus,
            "Please paste the job description.",
            "error"
        );
        return;
    }

    matchButton.disabled = true;
    matchButton.textContent = "Analyzing...";
    showMessage(matchStatus, "Comparing your skills with the job requirements...");
    results.hidden = true;

    try {
        const response = await fetch("/api/jobs/match", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                resume_text: resume,
                job_description: job
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Matching failed.");
        }

        const score = Math.max(
            0,
            Math.min(100, Number(data.match_score) || 0)
        );

        document.getElementById("matchScore").textContent = `${score}%`;
        document.getElementById("recommendation").textContent =
            data.recommendation || "Analysis complete";

        document.getElementById("scoreSummary").textContent =
            `${data.matched_skills.length} of ${data.required_skills.length} recognized job skills matched.`;

        document.getElementById("scoreCircle").style.background =
            `conic-gradient(var(--primary) ${score * 3.6}deg, #ececf5 0deg)`;

        document.getElementById("progressBar").style.width = `${score}%`;

        renderSkills("matchedSkills", data.matched_skills, "");
        renderSkills("missingSkills", data.missing_skills, "missing");
        renderSkills("resumeSkills", data.resume_skills, "neutral");

        results.hidden = false;
        showMessage(matchStatus, "Analysis completed successfully!", "success");

        results.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    } catch (error) {
        showMessage(matchStatus, error.message, "error");
    } finally {
        matchButton.disabled = false;
        matchButton.textContent = "Analyze my match →";
    }
});
