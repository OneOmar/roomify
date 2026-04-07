import type { Route } from "./+types/home";
import Navbar from "../../components/Navbar";
import Button from "../../components/ui/Button";
import { ArrowRight, ArrowUpRight, Clock, Layers } from "lucide-react";
import Upload from "../../components/Upload";
import {useNavigate} from "react-router";

// Page metadata
export function meta({}: Route.MetaArgs) {
  return [
    { title: "Roomify" },
    { name: "description", content: "AI-powered design with Roomify" },
  ];
}

export default function Home() {
  const navigate = useNavigate();

  // Redirect to visualizer after upload
  const handleUploadComplete = () => {
    const id = Date.now().toString();
    navigate(`/visualizer/${id}`);
    return true;
  };

  return (
    <div className="home">
      {/* Top navigation */}
      <Navbar />

      {/* Hero section */}
      <section className="hero">
        {/* Announcement badge */}
        <div className="announce">
          <div className="dot">
            <div className="pulse" />
          </div>
          <p>Introducing Roomify v2.0</p>
        </div>

        {/* Main heading */}
        <h1>
          Build beautiful spaces at the speed of thought with Roomify
        </h1>

        {/* Subtitle */}
        <p className="subtitle">
          AI-powered tool to design, render, and ship projects faster.
        </p>

        {/* Actions */}
        <div className="actions">
          <a href="#upload" className="cta">
            Start Building <ArrowRight className="icon" />
          </a>

          <Button variant="outline" size="lg">
            Watch Demo
          </Button>
        </div>

        {/* Upload section */}
        <div id="upload" className="upload-shell">
          <div className="grid-overlay" />

          <div className="upload-card">
            <div className="upload-head">
              <div className="upload-icon">
                <Layers className="icon" />
              </div>

              <h3>Upload your floor plan</h3>
              <p>JPG, PNG up to 10MB</p>
            </div>
            <Upload onComplete={handleUploadComplete} />
          </div>
        </div>
      </section>

      {/* Projects section */}
      <section className="projects">
        <div className="section-inner">
          {/* Section header */}
          <div className="section-head">
            <div className="copy">
              <h2>Projects</h2>
              <p>Latest and community projects in one place.</p>
            </div>
          </div>

          {/* Project list */}
          <div className="projects-grid">
            <div className="project-card group">
              {/* Preview */}
              <div className="preview">
                <img alt="Project preview" />
                <div className="badge">
                  <span>Community</span>
                </div>
              </div>

              {/* Content */}
              <div className="card-body">
                <div>
                  <h3>Project Manhattan</h3>

                  {/* Metadata */}
                  <div className="meta">
                    <Clock size={12} />
                    <span>
                      {new Date("2026-01-01").toLocaleDateString()}
                    </span>
                    <span>By Omar DEV</span>
                  </div>
                </div>

                {/* Action icon */}
                <div className="arrow">
                  <ArrowUpRight size={18} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}