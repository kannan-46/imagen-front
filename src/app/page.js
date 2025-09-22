"use client";
import {
  Button,
  Stack,
  TextField,
  Typography,
  Card,
  CardContent,
  CardMedia,
} from "@mui/material";
import { useState, useEffect } from "react";

export default function Page() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);

  const generateThumbnail = async () => {
    if (!title) {
      alert(
        "Please enter a course title first to provide context for the image."
      );
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        "http://localhost:3001/courses/generate-thumbnail",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            courseTitle: title,
            courseDescription: description,
            courseContent: content,
          }),
        }
      );

      if (!res.ok) {
        // Handle server errors more gracefully
        const errorText = await res.text();
        throw new Error(`Server responded with ${res.status}: ${errorText}`);
      }

      const data = await res.json();
      console.log("✅ Thumbnail Response:", data);

      if (data.url) {
        setThumbnailUrl(data.url); // update preview
      } else {
        alert("Thumbnail generation failed. Check the server logs.");
      }
    } catch (err) {
      console.error("❌ Error generating thumbnail:", err);
      alert(`An error occurred: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const createCourse = async () => {
    try {
      const res = await fetch("http://localhost:3001/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseTitle: title,
          courseDescription: description,
          courseContent: content,
          thumbnailUrl,
        }),
      });

      if (!res.ok) {
        throw new Error(`Server responded with ${res.status}`);
      }

      const data = await res.json();
      alert("✅ Course created: " + data.courseId);

      // 🔥 Refresh UI
      setCourses((prev) => [...prev, data]); // append OR
      // await getCourses(); // re-fetch all
    } catch (err) {
      console.error("❌ Error creating course:", err);
    }
  };

  const getCourses = async () => {
    const res = await fetch("http://localhost:3001/courses");
    const data = await res.json();
    setCourses(data);
  };

  useEffect(() => {
    getCourses();
  }, []);

  return (
    <Stack
      sx={{
        padding: "20px",
        fontFamily: "sans-serif",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        maxWidth: "500px",
        justifyContent: "center",
      }}
    >
      <Typography variant="h3">Create Courses</Typography>
      <TextField
        label="Course title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        variant="outlined"
        fullWidth
        margin="normal"
      />

      <TextField
        label="Course Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        variant="outlined"
        fullWidth
        margin="normal"
      />

      <TextField
        label="Course Content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        variant="outlined"
        fullWidth
        margin="normal"
      />

      <Button
        onClick={generateThumbnail}
        disabled={loading}
        sx={{ cursor: "pointer", bgcolor: "#33A89D", color: "white" }}
      >
        {loading ? "Generating Thumbnail" : "Generate Thumbnail Preview"}
      </Button>

      {thumbnailUrl && (
        <Stack>
          <Typography>📷 Thumbnail Preview</Typography>
          <img
            src={thumbnailUrl}
            alt="Thumbnail"
            style={{ width: "256px", border: "1px solid #ccc" }}
          />
        </Stack>
      )}

      <Button
        onClick={createCourse}
        sx={{
          cursor: "pointer",
          background: "#EE4B2B",
          color: "white",
          width: "10rem",
          ml: "10rem",
          mt: "3rem",
        }}
      >
        Create Course
      </Button>

      {/* Render Course Cards */}
      <Stack spacing={2} mt={4}>
        {courses.map((course, idx) => (
          <Card key={idx} sx={{ maxWidth: 280, borderRadius: 3, boxShadow: 3 }}>
            {/* Thumbnail */}
            <Stack sx={{ p: 1.5 }}>
              <CardMedia
                component="img"
                image={course.thumbnailUrl}
                alt={course.courseTitle}
              />
            </Stack>
            <Stack>
              <CardContent>
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{ fontWeight: "bold" }}
                >
                  {course.courseTitle}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {course.courseDescription}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ mt: 1, color: "text.primary" }}
                >
                  {course.courseContent}
                </Typography>
              </CardContent>

              {/* Actions */}
              <Stack direction="row" justifyContent="center" sx={{ p: 2 }}>
                <Button
                  variant="contained"
                  sx={{ bgcolor: "#33A89D", "&:hover": { bgcolor: "#2a867e" } }}
                >
                  Enroll
                </Button>
              </Stack>
            </Stack>
          </Card>
        ))}
      </Stack>
    </Stack>
  );
}
