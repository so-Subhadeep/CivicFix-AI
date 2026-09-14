import React, { useState, useRef, useEffect } from "react";
import { db } from "./firebase";
import { collection, addDoc } from "firebase/firestore";

import {
  GoogleMap,
  Marker,
  Autocomplete,
  useJsApiLoader,
} from "@react-google-maps/api";

// ─────────────────────────────────────────────────────────────────────────────
// Google Maps
// ─────────────────────────────────────────────────────────────────────────────

const libraries = ["places"];

const defaultCenter = {
  lat: 22.5726,
  lng: 88.3639,
};

const mapContainerStyle = {
  width: "100%",
  height: "300px",
  borderRadius: "12px",
};

// ─────────────────────────────────────────────────────────────────────────────
// Images
// ─────────────────────────────────────────────────────────────────────────────

const MAX_IMAGES = 2;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
];

// ─────────────────────────────────────────────────────────────────────────────
// Spinner
// ─────────────────────────────────────────────────────────────────────────────

function Spinner({ color = "#fff" }) {
  return (
    <>
      <style>{`
        @keyframes civicFixSpin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>

      <div
        style={{
          width: "14px",
          height: "14px",
          border: `2px solid ${color}40`,
          borderTop: `2px solid ${color}`,
          borderRadius: "50%",
          animation: "civicFixSpin 0.7s linear infinite",
          flexShrink: 0,
        }}
      />
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Field
// ─────────────────────────────────────────────────────────────────────────────

function Field({ label, hint, children }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "6px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
        }}
      >
        <label
          style={{
            fontSize: "13px",
            fontWeight: 600,
            color: "#374151",
            letterSpacing: "0.01em",
          }}
        >
          {label}
        </label>

        {hint && (
          <span
            style={{
              fontSize: "11px",
              color: "#94A3B8",
            }}
          >
            {hint}
          </span>
        )}
      </div>

      {children}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Input
// ─────────────────────────────────────────────────────────────────────────────

const inputBase = {
  width: "100%",
  boxSizing: "border-box",
  padding: "11px 14px",
  fontSize: "14px",
  color: "#0F172A",
  backgroundColor: "#F8FAFC",
  border: "1.5px solid #E2E8F0",
  borderRadius: "10px",
  outline: "none",
  transition:
    "border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease",
  fontFamily: "inherit",
};

function StyledInput({
  value,
  onChange,
  placeholder,
  required,
  type = "text",
}) {
  const [focused, setFocused] = useState(false);

  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        ...inputBase,
        borderColor: focused ? "#6366F1" : "#E2E8F0",
        backgroundColor: focused ? "#FAFBFF" : "#F8FAFC",
        boxShadow: focused
          ? "0 0 0 3px rgba(99,102,241,0.12)"
          : "none",
      }}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Textarea
// ─────────────────────────────────────────────────────────────────────────────

function StyledTextarea({
  value,
  onChange,
  placeholder,
  required,
}) {
  const [focused, setFocused] = useState(false);

  return (
    <textarea
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      rows={5}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        ...inputBase,
        resize: "vertical",
        lineHeight: 1.7,
        minHeight: "120px",
        borderColor: focused ? "#6366F1" : "#E2E8F0",
        backgroundColor: focused ? "#FAFBFF" : "#F8FAFC",
        boxShadow: focused
          ? "0 0 0 3px rgba(99,102,241,0.12)"
          : "none",
      }}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

function IssueForm({ user }) {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey:
      process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
    libraries,
  });

  // ───────────────────────────────────────────────────────────────────────────
  // Form
  // ───────────────────────────────────────────────────────────────────────────

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [coordinates, setCoordinates] = useState(null);

  // ───────────────────────────────────────────────────────────────────────────
  // General state
  // ───────────────────────────────────────────────────────────────────────────

  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGettingLocation, setIsGettingLocation] =
    useState(false);

  // ───────────────────────────────────────────────────────────────────────────
  // Images
  // ───────────────────────────────────────────────────────────────────────────

  const [images, setImages] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);

  // ───────────────────────────────────────────────────────────────────────────
  // Camera
  // ───────────────────────────────────────────────────────────────────────────

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);

  // ───────────────────────────────────────────────────────────────────────────
  // Refs
  // ───────────────────────────────────────────────────────────────────────────

  const autocompleteRef = useRef(null);
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);

  // ───────────────────────────────────────────────────────────────────────────
  // Image previews
  // ───────────────────────────────────────────────────────────────────────────

  useEffect(() => {
    const urls = images.map((file) =>
      URL.createObjectURL(file)
    );

    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) =>
        URL.revokeObjectURL(url)
      );
    };
  }, [images]);

  // ───────────────────────────────────────────────────────────────────────────
  // Camera video
  // ───────────────────────────────────────────────────────────────────────────

  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream, isCameraOpen]);

  // ───────────────────────────────────────────────────────────────────────────
  // Camera cleanup
  // ───────────────────────────────────────────────────────────────────────────

  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream
          .getTracks()
          .forEach((track) => track.stop());
      }
    };
  }, [cameraStream]);

  // ───────────────────────────────────────────────────────────────────────────
  // AI Description
  // ───────────────────────────────────────────────────────────────────────────

  const handleGenerateDescription = async () => {
    if (!title.trim()) {
      alert("Please enter a title first.");
      return;
    }

    setIsGenerating(true);

    setTimeout(() => {
      const templates = [
        `The issue regarding "${title}" has been observed at ${
          location || "the specified location"
        }. This problem has been affecting the surrounding area and may lead to inconvenience and safety concerns for residents and commuters. Immediate attention from the concerned authorities is requested.`,

        `A civic issue has been reported: "${title}". It is located at ${
          location || "the mentioned area"
        } and has persisted for some time. This situation may cause discomfort and potential hazards, and it is recommended that appropriate action be taken as soon as possible.`,

        `This is to report a problem identified as "${title}" near ${
          location || "the given location"
        }. The issue is impacting daily activities and could worsen if not addressed promptly. Kindly look into the matter and resolve it at the earliest.`,
      ];

      setDescription(
        templates[
          Math.floor(
            Math.random() * templates.length
          )
        ]
      );

      setIsGenerating(false);
    }, 900);
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Google Maps - Autocomplete
  // ───────────────────────────────────────────────────────────────────────────

  const handlePlaceChanged = () => {
    if (!autocompleteRef.current) return;

    const place =
      autocompleteRef.current.getPlace();

    if (
      !place.geometry ||
      !place.geometry.location
    ) {
      return;
    }

    const lat =
      place.geometry.location.lat();

    const lng =
      place.geometry.location.lng();

    setCoordinates({
      lat,
      lng,
    });

    setLocation(
      place.formatted_address ||
        place.name ||
        ""
    );
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Marker drag
  // ───────────────────────────────────────────────────────────────────────────

  const handleMarkerDragEnd = (event) => {
    const lat =
      event.latLng.lat();

    const lng =
      event.latLng.lng();

    setCoordinates({
      lat,
      lng,
    });

    if (window.google) {
      const geocoder =
        new window.google.maps.Geocoder();

      geocoder.geocode(
        {
          location: {
            lat,
            lng,
          },
        },
        (results, status) => {
          if (
            status === "OK" &&
            results &&
            results.length > 0
          ) {
            setLocation(
              results[0].formatted_address
            );
          }
        }
      );
    }
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Map click
  // ───────────────────────────────────────────────────────────────────────────

  const handleMapClick = (event) => {
    const lat =
      event.latLng.lat();

    const lng =
      event.latLng.lng();

    setCoordinates({
      lat,
      lng,
    });

    if (window.google) {
      const geocoder =
        new window.google.maps.Geocoder();

      geocoder.geocode(
        {
          location: {
            lat,
            lng,
          },
        },
        (results, status) => {
          if (
            status === "OK" &&
            results &&
            results.length > 0
          ) {
            setLocation(
              results[0].formatted_address
            );
          }
        }
      );
    }
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Current location
  // ───────────────────────────────────────────────────────────────────────────

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert(
        "Geolocation is not supported by your browser."
      );
      return;
    }

    setIsGettingLocation(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat =
          position.coords.latitude;

        const lng =
          position.coords.longitude;

        setCoordinates({
          lat,
          lng,
        });

        if (window.google) {
          const geocoder =
            new window.google.maps.Geocoder();

          geocoder.geocode(
            {
              location: {
                lat,
                lng,
              },
            },
            (results, status) => {
              if (
                status === "OK" &&
                results &&
                results.length > 0
              ) {
                setLocation(
                  results[0].formatted_address
                );
              }

              setIsGettingLocation(false);
            }
          );
        } else {
          setLocation(
            `${lat.toFixed(6)}, ${lng.toFixed(6)}`
          );

          setIsGettingLocation(false);
        }
      },
      (error) => {
        console.error(
          "Location error:",
          error
        );

        setIsGettingLocation(false);

        alert(
          "Unable to access your location. Please allow location permission in your browser."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Validate image
  // ───────────────────────────────────────────────────────────────────────────

  const validateImage = (file) => {
    if (
      !ALLOWED_IMAGE_TYPES.includes(
        file.type
      )
    ) {
      alert(
        `"${file.name}" is not supported.\n\nOnly PNG and JPG/JPEG images are allowed.`
      );

      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      alert(
        `"${file.name}" is larger than 10 MB.\n\nPlease select a smaller image.`
      );

      return false;
    }

    return true;
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Select image
  // ───────────────────────────────────────────────────────────────────────────

  const handleImageChange = (event) => {
    const selectedFiles =
      Array.from(
        event.target.files || []
      );

    if (!selectedFiles.length) {
      return;
    }

    const remainingSlots =
      MAX_IMAGES - images.length;

    if (remainingSlots <= 0) {
      alert(
        "You can upload a maximum of 2 images per issue."
      );

      event.target.value = "";
      return;
    }

    const filesToCheck =
      selectedFiles.slice(
        0,
        remainingSlots
      );

    if (
      selectedFiles.length >
      remainingSlots
    ) {
      alert(
        `You can upload a maximum of ${MAX_IMAGES} images per issue.`
      );
    }

    const validFiles =
      filesToCheck.filter(
        validateImage
      );

    if (validFiles.length > 0) {
      setImages((prev) => [
        ...prev,
        ...validFiles,
      ]);
    }

    event.target.value = "";
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Remove image
  // ───────────────────────────────────────────────────────────────────────────

  const removeImage = (index) => {
    setImages((prev) =>
      prev.filter(
        (_, imageIndex) =>
          imageIndex !== index
      )
    );
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Open camera
  // ───────────────────────────────────────────────────────────────────────────

  const openCamera = async () => {
    if (images.length >= MAX_IMAGES) {
      alert(
        "You can upload a maximum of 2 images per issue."
      );
      return;
    }

    if (
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      alert(
        "Camera access is not supported by this browser. Please use Select Image instead."
      );
      return;
    }

    try {
      const stream =
        await navigator.mediaDevices.getUserMedia(
          {
            video: {
              facingMode: {
                ideal: "environment",
              },
            },
            audio: false,
          }
        );

      setCameraStream(stream);
      setIsCameraOpen(true);
    } catch (error) {
      console.error(
        "Camera error:",
        error
      );

      if (
        error.name ===
        "NotAllowedError"
      ) {
        alert(
          "Camera permission was denied. Please allow camera access and try again."
        );
      } else if (
        error.name ===
        "NotFoundError"
      ) {
        alert(
          "No camera was found on this device."
        );
      } else {
        alert(
          "Unable to access the camera. Please try again."
        );
      }
    }
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Close camera
  // ───────────────────────────────────────────────────────────────────────────

  const closeCamera = () => {
    if (cameraStream) {
      cameraStream
        .getTracks()
        .forEach((track) =>
          track.stop()
        );
    }

    if (videoRef.current) {
      videoRef.current.srcObject =
        null;
    }

    setCameraStream(null);
    setIsCameraOpen(false);
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Capture photo
  // ───────────────────────────────────────────────────────────────────────────

  const capturePhoto = () => {
    if (
      !cameraStream ||
      !videoRef.current
    ) {
      return;
    }

    const video =
      videoRef.current;

    if (
      !video.videoWidth ||
      !video.videoHeight
    ) {
      alert(
        "Camera is not ready yet. Please wait a moment."
      );
      return;
    }

    const canvas =
      document.createElement(
        "canvas"
      );

    canvas.width =
      video.videoWidth;

    canvas.height =
      video.videoHeight;

    const context =
      canvas.getContext("2d");

    if (!context) {
      alert(
        "Unable to capture photo."
      );
      return;
    }

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          alert(
            "Unable to capture photo."
          );
          return;
        }

        const file = new File(
          [blob],
          `civic-issue-${Date.now()}.jpg`,
          {
            type: "image/jpeg",
          }
        );

        setImages((prev) => [
          ...prev,
          file,
        ]);

        closeCamera();
      },
      "image/jpeg",
      0.8
    );
  };

  // ───────────────────────────────────────────────────────────────────────────
  // IMPORTANT:
  // Compress image before putting it into Firestore.
  //
  // Firebase Storage is NOT used because your current Firebase project
  // does not have Storage available on the current plan.
  // ───────────────────────────────────────────────────────────────────────────

  const compressImage = (
    file
  ) => {
    return new Promise(
      (resolve, reject) => {
        const reader =
          new FileReader();

        reader.onload = (event) => {
          const img =
            new Image();

          img.onload = () => {
            try {
              const canvas =
                document.createElement(
                  "canvas"
                );

              // Small enough to keep Firestore document size reasonable.
              const MAX_WIDTH = 640;
              const MAX_HEIGHT = 640;

              let width = img.width;
              let height = img.height;

              if (
                width >
                MAX_WIDTH
              ) {
                height =
                  height *
                  (MAX_WIDTH /
                    width);

                width =
                  MAX_WIDTH;
              }

              if (
                height >
                MAX_HEIGHT
              ) {
                width =
                  width *
                  (MAX_HEIGHT /
                    height);

                height =
                  MAX_HEIGHT;
              }

              canvas.width =
                Math.round(width);

              canvas.height =
                Math.round(height);

              const ctx =
                canvas.getContext(
                  "2d"
                );

              if (!ctx) {
                reject(
                  new Error(
                    "Could not process image."
                  )
                );
                return;
              }

              ctx.drawImage(
                img,
                0,
                0,
                canvas.width,
                canvas.height
              );

              const dataUrl =
                canvas.toDataURL(
                  "image/jpeg",
                  0.45
                );

              resolve(
                dataUrl
              );
            } catch (error) {
              reject(error);
            }
          };

          img.onerror = () => {
            reject(
              new Error(
                "Invalid image file."
              )
            );
          };

          img.src =
            event.target.result;
        };

        reader.onerror = () => {
          reject(
            new Error(
              "Unable to read image."
            )
          );
        };

        reader.readAsDataURL(
          file
        );
      }
    );
  };

  // ───────────────────────────────────────────────────────────────────────────
  // SUBMIT ISSUE
  // ───────────────────────────────────────────────────────────────────────────

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) {
      return;
    }

    // ────────────────────────────────────────────────────────────────────────
    // Validation
    // ────────────────────────────────────────────────────────────────────────

    if (!user) {
      alert(
        "❌ You must be logged in."
      );
      return;
    }

    if (!title.trim()) {
      alert(
        "❌ Please enter an issue title."
      );
      return;
    }

    if (!location.trim()) {
      alert(
        "❌ Please enter or select a location."
      );
      return;
    }

    if (!coordinates) {
      alert(
        "❌ Please select the issue location on the map."
      );
      return;
    }

    if (!description.trim()) {
      alert(
        "❌ Please enter an issue description."
      );
      return;
    }

    if (images.length > MAX_IMAGES) {
      alert(
        "❌ Maximum 2 images are allowed."
      );
      return;
    }

    // ────────────────────────────────────────────────────────────────────────
    // Start loading
    // ────────────────────────────────────────────────────────────────────────

    setIsSubmitting(true);

    try {
      console.log(
        "CivicFix: starting submission..."
      );

      // ──────────────────────────────────────────────────────────────────────
      // Compress images
      // ──────────────────────────────────────────────────────────────────────

      const imageData = [];

      for (
        let i = 0;
        i < images.length;
        i++
      ) {
        console.log(
          `CivicFix: processing image ${
            i + 1
          }/${images.length}`
        );

        const compressed =
          await compressImage(
            images[i]
          );

        imageData.push(
          compressed
        );
      }

      console.log(
        "CivicFix: images processed."
      );

      // ──────────────────────────────────────────────────────────────────────
      // Firestore document
      // ──────────────────────────────────────────────────────────────────────

      const issueData = {
        title:
          title.trim(),

        location:
          location.trim(),

        description:
          description.trim(),

        latitude:
          coordinates.lat,

        longitude:
          coordinates.lng,

        images:
          imageData,

        status:
          "open",

        createdAt:
          new Date(),

        userId:
          user.uid,

        userEmail:
          user.email ||
          "",
      };

      console.log(
        "CivicFix: saving to Firestore..."
      );

      // NO Firebase Storage here.
      // Everything is saved directly to Firestore.

      const docRef =
        await addDoc(
          collection(
            db,
            "issues"
          ),
          issueData
        );

      console.log(
        "CivicFix: issue saved:",
        docRef.id
      );

      // ──────────────────────────────────────────────────────────────────────
      // Success
      // ──────────────────────────────────────────────────────────────────────

      alert(
        "✅ Issue reported successfully!"
      );

      // Reset
      setTitle("");
      setLocation("");
      setDescription("");
      setCoordinates(null);
      setImages([]);

      if (
        fileInputRef.current
      ) {
        fileInputRef.current.value =
          "";
      }

    } catch (error) {
      console.error(
        "❌ CivicFix submission error:",
        error
      );

      let message =
        error?.message ||
        "Please try again.";

      if (
        error?.code ===
        "permission-denied"
      ) {
        message =
          "Firestore permission denied. Please check Firebase Rules.";
      }

      if (
        error?.code ===
        "resource-exhausted"
      ) {
        message =
          "The image is too large. Please use a smaller image.";
      }

      alert(
        `❌ Failed to submit issue.\n\n${message}`
      );

    } finally {
      // This guarantees the button doesn't remain stuck.
      setIsSubmitting(false);
    }
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Google Maps loading error
  // ───────────────────────────────────────────────────────────────────────────

  if (loadError) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily:
            "Inter, system-ui, sans-serif",
          color: "#DC2626",
          padding: "30px",
          textAlign: "center",
        }}
      >
        Failed to load Google Maps.
        <br />
        Please check your Google Maps API key
        and enabled APIs.
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────────
  // Google Maps loading
  // ───────────────────────────────────────────────────────────────────────────

  if (!isLoaded) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background:
            "linear-gradient(160deg, #F8F7FF 0%, #F0F4FF 50%, #F5F3FF 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily:
            "Inter, system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            color: "#6366F1",
            fontWeight: 600,
          }}
        >
          <Spinner color="#6366F1" />
          Loading map...
        </div>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────────
  // UI
  // ───────────────────────────────────────────────────────────────────────────

  return (
    <>
      <style>{`
        @keyframes fadeSlideIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .location-search-input::placeholder {
          color: #94A3B8;
        }

        .map-button:hover {
          border-color: #A5B4FC !important;
          background: #EEF2FF !important;
          transform: translateY(-1px);
        }

        .upload-option:hover {
          border-color: #A5B4FC !important;
          background: #F5F3FF !important;
          transform: translateY(-1px);
        }

        .remove-image-button:hover {
          background: #DC2626 !important;
          transform: scale(1.05);
        }
      `}</style>

      <div
        style={{
          minHeight: "100vh",
          background:
            "linear-gradient(160deg, #F8F7FF 0%, #F0F4FF 50%, #F5F3FF 100%)",
          fontFamily:
            "'Inter', 'Geist', system-ui, sans-serif",
          padding:
            "40px 24px 60px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Header */}

        <div
          style={{
            width: "100%",
            maxWidth: "620px",
            marginBottom: "28px",
            animation:
              "fadeSlideIn 0.4s ease",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              backgroundColor:
                "#EEF2FF",
              border:
                "1px solid #C7D2FE",
              borderRadius: "999px",
              padding: "4px 12px",
              marginBottom: "12px",
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                backgroundColor:
                  "#6366F1",
                boxShadow:
                  "0 0 6px #6366F180",
              }}
            />

            <span
              style={{
                fontSize: "11px",
                fontWeight: 600,
                color: "#4F46E5",
                letterSpacing:
                  "0.05em",
                textTransform:
                  "uppercase",
              }}
            >
              CivicFix AI
            </span>
          </div>

          <h1
            style={{
              fontSize: "26px",
              fontWeight: 800,
              color: "#0F172A",
              margin:
                "0 0 6px",
              letterSpacing:
                "-0.5px",
              lineHeight: 1.2,
            }}
          >
            Report a Civic Issue
          </h1>

          <p
            style={{
              margin: 0,
              fontSize: "14px",
              color: "#94A3B8",
              lineHeight: 1.6,
            }}
          >
            Help your community by
            flagging problems in your
            area.
          </p>
        </div>

        {/* Card */}

        <div
          style={{
            width: "100%",
            maxWidth: "620px",
            backgroundColor:
              "#FFFFFF",
            borderRadius: "20px",
            border:
              "1px solid #EEF0F4",
            boxShadow:
              "0 4px 24px rgba(79,70,229,0.08), 0 1px 4px rgba(0,0,0,0.04)",
            overflow: "hidden",
            animation:
              "fadeSlideIn 0.45s ease",
          }}
        >
          {/* Card Header */}

          <div
            style={{
              padding:
                "18px 28px",
              borderBottom:
                "1px solid #F1F5F9",
              display: "flex",
              alignItems: "center",
              justifyContent:
                "space-between",
              background:
                "linear-gradient(135deg, #FAFBFF, #F5F3FF)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <div
                style={{
                  width: "34px",
                  height: "34px",
                  borderRadius: "10px",
                  background:
                    "linear-gradient(135deg, #6366F1, #8B5CF6)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent:
                    "center",
                  boxShadow:
                    "0 2px 8px rgba(99,102,241,0.3)",
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line
                    x1="12"
                    y1="18"
                    x2="12"
                    y2="12"
                  />
                  <line
                    x1="9"
                    y1="15"
                    x2="15"
                    y2="15"
                  />
                </svg>
              </div>

              <div>
                <p
                  style={{
                    margin: 0,
                    fontSize: "14px",
                    fontWeight: 700,
                    color: "#0F172A",
                  }}
                >
                  Issue Details
                </p>

                <p
                  style={{
                    margin: 0,
                    fontSize: "12px",
                    color: "#94A3B8",
                  }}
                >
                  Fill in the details
                  below
                </p>
              </div>
            </div>

            <span
              style={{
                fontSize: "11px",
                fontWeight: 600,
                color: "#4F46E5",
                backgroundColor:
                  "#EEF2FF",
                border:
                  "1px solid #C7D2FE",
                borderRadius:
                  "999px",
                padding:
                  "4px 12px",
              }}
            >
              New Report
            </span>
          </div>

          {/* Form */}

          <form
            onSubmit={handleSubmit}
            style={{
              padding: "28px",
              display: "flex",
              flexDirection:
                "column",
              gap: "22px",
            }}
          >
            {/* Title */}

            <Field
              label="Issue Title"
              hint="Required"
            >
              <StyledInput
                value={title}
                onChange={(e) =>
                  setTitle(
                    e.target.value
                  )
                }
                placeholder="e.g. Broken streetlight on MG Road"
                required
              />
            </Field>

            {/* Location */}

            <Field
              label="Location"
              hint="Required"
            >
              <div
                style={{
                  display: "flex",
                  flexDirection:
                    "column",
                  gap: "10px",
                }}
              >
                <Autocomplete
                  onLoad={(
                    autocomplete
                  ) => {
                    autocompleteRef.current =
                      autocomplete;
                  }}
                  onPlaceChanged={
                    handlePlaceChanged
                  }
                >
                  <div
                    style={{
                      position:
                        "relative",
                    }}
                  >
                    <input
                      className="location-search-input"
                      value={location}
                      onChange={(e) =>
                        setLocation(
                          e.target
                            .value
                        )
                      }
                      placeholder="Search for a location..."
                      required
                      style={{
                        ...inputBase,
                        paddingRight:
                          "42px",
                      }}
                    />

                    <div
                      style={{
                        position:
                          "absolute",
                        right: "13px",
                        top: "50%",
                        transform:
                          "translateY(-50%)",
                        pointerEvents:
                          "none",
                      }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#6366F1"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle
                          cx="11"
                          cy="11"
                          r="7"
                        />
                        <path d="m20 20-3.5-3.5" />
                      </svg>
                    </div>
                  </div>
                </Autocomplete>

                {/* Current Location */}

                <button
                  type="button"
                  className="map-button"
                  onClick={
                    handleCurrentLocation
                  }
                  disabled={
                    isGettingLocation
                  }
                  style={{
                    alignSelf:
                      "flex-start",
                    display:
                      "inline-flex",
                    alignItems:
                      "center",
                    gap: "7px",
                    padding:
                      "8px 13px",
                    borderRadius:
                      "9px",
                    border:
                      "1.5px solid #C7D2FE",
                    background:
                      "#FAFBFF",
                    color: "#4F46E5",
                    fontSize:
                      "12px",
                    fontWeight: 600,
                    cursor:
                      isGettingLocation
                        ? "not-allowed"
                        : "pointer",
                  }}
                >
                  {isGettingLocation ? (
                    <>
                      <Spinner color="#6366F1" />
                      Detecting
                      location...
                    </>
                  ) : (
                    <>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#6366F1"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle
                          cx="12"
                          cy="12"
                          r="3"
                        />
                        <path d="M12 2v3" />
                        <path d="M12 19v3" />
                        <path d="M2 12h3" />
                        <path d="M19 12h3" />
                      </svg>

                      Use my current
                      location
                    </>
                  )}
                </button>

                {/* Map */}

                <div
                  style={{
                    overflow:
                      "hidden",
                    borderRadius:
                      "12px",
                    border:
                      "1px solid #E2E8F0",
                    boxShadow:
                      "0 2px 8px rgba(15,23,42,0.06)",
                  }}
                >
                  <GoogleMap
                    mapContainerStyle={
                      mapContainerStyle
                    }
                    center={
                      coordinates ||
                      defaultCenter
                    }
                    zoom={
                      coordinates
                        ? 16
                        : 12
                    }
                    onClick={
                      handleMapClick
                    }
                    options={{
                      streetViewControl:
                        false,
                      mapTypeControl:
                        false,
                      fullscreenControl:
                        true,
                      zoomControl:
                        true,
                    }}
                  >
                    {coordinates && (
                      <Marker
                        position={
                          coordinates
                        }
                        draggable
                        onDragEnd={
                          handleMarkerDragEnd
                        }
                      />
                    )}
                  </GoogleMap>
                </div>

                {coordinates && (
                  <div
                    style={{
                      display: "flex",
                      alignItems:
                        "center",
                      gap: "8px",
                      padding:
                        "8px 10px",
                      borderRadius:
                        "8px",
                      backgroundColor:
                        "#F8FAFC",
                      border:
                        "1px solid #E2E8F0",
                      fontSize:
                        "11px",
                      color:
                        "#64748B",
                    }}
                  >
                    <span
                      style={{
                        width: "6px",
                        height:
                          "6px",
                        borderRadius:
                          "50%",
                        backgroundColor:
                          "#22C55E",
                      }}
                    />

                    Location
                    selected

                    <span
                      style={{
                        marginLeft:
                          "auto",
                        fontFamily:
                          "monospace",
                        color:
                          "#475569",
                      }}
                    >
                      {coordinates.lat.toFixed(
                        6
                      )}
                      ,{" "}
                      {coordinates.lng.toFixed(
                        6
                      )}
                    </span>
                  </div>
                )}

                <span
                  style={{
                    fontSize:
                      "11px",
                    color:
                      "#94A3B8",
                  }}
                >
                  Search a place,
                  click on the map,
                  or drag the marker
                  to select the exact
                  location.
                </span>
              </div>
            </Field>

            {/* Images */}

            <Field
              label="Upload Images"
              hint="Optional"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg"
                multiple
                onChange={
                  handleImageChange
                }
                style={{
                  display: "none",
                }}
              />

              {images.length <
                MAX_IMAGES && (
                <div
                  style={{
                    border:
                      "1.5px dashed #C7D2FE",
                    borderRadius:
                      "12px",
                    backgroundColor:
                      "#FAFBFF",
                    padding: "20px",
                    display:
                      "flex",
                    flexDirection:
                      "column",
                    alignItems:
                      "center",
                    gap: "10px",
                  }}
                >
                  <div
                    style={{
                      width: "42px",
                      height:
                        "42px",
                      borderRadius:
                        "12px",
                      background:
                        "linear-gradient(135deg, #EEF2FF, #E0E7FF)",
                      display:
                        "flex",
                      alignItems:
                        "center",
                      justifyContent:
                        "center",
                    }}
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#6366F1"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect
                        x="3"
                        y="3"
                        width="18"
                        height="18"
                        rx="2"
                      />
                      <circle
                        cx="8.5"
                        cy="8.5"
                        r="1.5"
                      />
                      <polyline points="21 15 16 10 5 21" />
                    </svg>
                  </div>

                  <div
                    style={{
                      textAlign:
                        "center",
                    }}
                  >
                    <p
                      style={{
                        margin: 0,
                        fontSize:
                          "13px",
                        fontWeight: 600,
                        color:
                          "#475569",
                      }}
                    >
                      Add photos of
                      the issue
                    </p>

                    <p
                      style={{
                        margin:
                          "4px 0 0",
                        fontSize:
                          "11px",
                        color:
                          "#94A3B8",
                      }}
                    >
                      Maximum 2 images
                      • PNG/JPG • 10MB
                      each
                    </p>
                  </div>

                  <div
                    style={{
                      display:
                        "flex",
                      gap: "10px",
                      width: "100%",
                      marginTop:
                        "4px",
                    }}
                  >
                    <button
                      type="button"
                      className="upload-option"
                      onClick={() =>
                        fileInputRef.current?.click()
                      }
                      style={{
                        flex: 1,
                        display:
                          "flex",
                        alignItems:
                          "center",
                        justifyContent:
                          "center",
                        gap: "7px",
                        padding:
                          "10px 12px",
                        borderRadius:
                          "9px",
                        border:
                          "1.5px solid #C7D2FE",
                        backgroundColor:
                          "#FFFFFF",
                        color:
                          "#4F46E5",
                        fontSize:
                          "12px",
                        fontWeight: 600,
                        cursor:
                          "pointer",
                      }}
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M4 4h5" />
                        <path d="M4 4v5" />
                        <path d="M20 20h-5" />
                        <path d="M20 20v-5" />
                        <path d="M4 20l5-5" />
                        <path d="M4 20v-5" />
                        <path d="M20 4l-5 5" />
                        <path d="M20 4v5" />
                      </svg>

                      Select Image
                    </button>

                    <button
                      type="button"
                      className="upload-option"
                      onClick={
                        openCamera
                      }
                      style={{
                        flex: 1,
                        display:
                          "flex",
                        alignItems:
                          "center",
                        justifyContent:
                          "center",
                        gap: "7px",
                        padding:
                          "10px 12px",
                        borderRadius:
                          "9px",
                        border:
                          "1.5px solid #C7D2FE",
                        backgroundColor:
                          "#FFFFFF",
                        color:
                          "#4F46E5",
                        fontSize:
                          "12px",
                        fontWeight: 600,
                        cursor:
                          "pointer",
                      }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M14.5 4h-5L8 6H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3l-.5-2z" />
                        <circle
                          cx="12"
                          cy="12"
                          r="3"
                        />
                      </svg>

                      Camera
                    </button>
                  </div>
                </div>
              )}

              {/* Image previews */}

              {images.length > 0 && (
                <div
                  style={{
                    display:
                      "grid",
                    gridTemplateColumns:
                      images.length ===
                      1
                        ? "1fr"
                        : "repeat(2, 1fr)",
                    gap: "10px",
                    marginTop:
                      "12px",
                  }}
                >
                  {images.map(
                    (
                      file,
                      index
                    ) => (
                      <div
                        key={`${file.name}-${index}`}
                        style={{
                          position:
                            "relative",
                          height:
                            "150px",
                          borderRadius:
                            "12px",
                          overflow:
                            "hidden",
                          border:
                            "1px solid #E2E8F0",
                          backgroundColor:
                            "#F8FAFC",
                        }}
                      >
                        <img
                          src={
                            previewUrls[
                              index
                            ]
                          }
                          alt={`Issue preview ${
                            index + 1
                          }`}
                          style={{
                            width:
                              "100%",
                            height:
                              "100%",
                            objectFit:
                              "cover",
                            display:
                              "block",
                          }}
                        />

                        <div
                          style={{
                            position:
                              "absolute",
                            left:
                              "8px",
                            top:
                              "8px",
                            padding:
                              "4px 8px",
                            borderRadius:
                              "999px",
                            backgroundColor:
                              "rgba(15,23,42,0.72)",
                            color:
                              "#FFFFFF",
                            fontSize:
                              "10px",
                            fontWeight:
                              600,
                          }}
                        >
                          Image{" "}
                          {index +
                            1}
                        </div>

                        <button
                          type="button"
                          className="remove-image-button"
                          onClick={() =>
                            removeImage(
                              index
                            )
                          }
                          style={{
                            position:
                              "absolute",
                            right:
                              "8px",
                            top:
                              "8px",
                            width:
                              "28px",
                            height:
                              "28px",
                            borderRadius:
                              "50%",
                            border:
                              "none",
                            backgroundColor:
                              "rgba(15,23,42,0.72)",
                            color:
                              "#FFFFFF",
                            cursor:
                              "pointer",
                            display:
                              "flex",
                            alignItems:
                              "center",
                            justifyContent:
                              "center",
                            fontSize:
                              "18px",
                          }}
                        >
                          ×
                        </button>

                        <div
                          style={{
                            position:
                              "absolute",
                            left:
                              "8px",
                            right:
                              "8px",
                            bottom:
                              "8px",
                            padding:
                              "6px 8px",
                            borderRadius:
                              "7px",
                            backgroundColor:
                              "rgba(15,23,42,0.72)",
                            color:
                              "#FFFFFF",
                            fontSize:
                              "10px",
                            overflow:
                              "hidden",
                            textOverflow:
                              "ellipsis",
                            whiteSpace:
                              "nowrap",
                          }}
                          title={
                            file.name
                          }
                        >
                          {
                            file.name
                          }
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}

              <div
                style={{
                  display:
                    "flex",
                  justifyContent:
                    "space-between",
                  alignItems:
                    "center",
                  marginTop:
                    "8px",
                }}
              >
                <span
                  style={{
                    fontSize:
                      "11px",
                    color:
                      "#94A3B8",
                  }}
                >
                  PNG or JPG only •
                  Maximum 10MB per
                  image
                </span>

                <span
                  style={{
                    fontSize:
                      "11px",
                    fontWeight: 600,
                    color:
                      images.length ===
                      MAX_IMAGES
                        ? "#4F46E5"
                        : "#64748B",
                  }}
                >
                  {images.length}/
                  {MAX_IMAGES}
                </span>
              </div>
            </Field>

            {/* Description */}

            <Field
              label="Description"
              hint="AI-assisted"
            >
              <StyledTextarea
                value={description}
                onChange={(e) =>
                  setDescription(
                    e.target
                      .value
                  )
                }
                placeholder="Describe the issue in detail, or use AI to generate one…"
                required
              />

              <button
                type="button"
                onClick={
                  handleGenerateDescription
                }
                disabled={
                  isGenerating
                }
                style={{
                  marginTop:
                    "10px",
                  display:
                    "inline-flex",
                  alignItems:
                    "center",
                  gap: "7px",
                  padding:
                    "9px 18px",
                  borderRadius:
                    "10px",
                  border:
                    "1.5px solid #C7D2FE",
                  background:
                    isGenerating
                      ? "#EEF2FF"
                      : "linear-gradient(135deg, #EEF2FF, #E0E7FF)",
                  color:
                    "#4F46E5",
                  fontSize:
                    "13px",
                  fontWeight: 600,
                  cursor:
                    isGenerating
                      ? "not-allowed"
                      : "pointer",
                  opacity:
                    isGenerating
                      ? 0.75
                      : 1,
                }}
              >
                {isGenerating ? (
                  <>
                    <Spinner color="#6366F1" />
                    Generating…
                  </>
                ) : (
                  <>
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#6366F1"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                    </svg>

                    Generate with AI
                  </>
                )}
              </button>
            </Field>

            <div
              style={{
                height: "1px",
                background:
                  "linear-gradient(90deg, #E0E7FF, transparent)",
              }}
            />

            {/* Submit */}

            <button
              type="submit"
              disabled={
                isSubmitting
              }
              style={{
                width: "100%",
                padding:
                  "13px",
                borderRadius:
                  "12px",
                border:
                  "none",
                background:
                  isSubmitting
                    ? "#A5B4FC"
                    : "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
                color:
                  "#fff",
                fontSize:
                  "15px",
                fontWeight:
                  700,
                cursor:
                  isSubmitting
                    ? "not-allowed"
                    : "pointer",
                display:
                  "flex",
                alignItems:
                  "center",
                justifyContent:
                  "center",
                gap:
                  "8px",
                boxShadow:
                  isSubmitting
                    ? "none"
                    : "0 4px 14px rgba(99,102,241,0.35)",
              }}
            >
              {isSubmitting ? (
                <>
                  <Spinner color="#fff" />
                  Submitting…
                </>
              ) : (
                <>
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line
                      x1="22"
                      y1="2"
                      x2="11"
                      y2="13"
                    />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>

                  Submit Report
                </>
              )}
            </button>

            <p
              style={{
                margin: 0,
                textAlign:
                  "center",
                fontSize:
                  "12px",
                color:
                  "#CBD5E1",
              }}
            >
              Your report will be
              reviewed by local
              authorities
            </p>
          </form>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────────────
          CAMERA MODAL
      ───────────────────────────────────────────────────────────────────── */}

      {isCameraOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            backgroundColor:
              "rgba(15, 23, 42, 0.88)",
            display: "flex",
            alignItems:
              "center",
            justifyContent:
              "center",
            padding: "20px",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth:
                "520px",
              backgroundColor:
                "#FFFFFF",
              borderRadius:
                "20px",
              overflow:
                "hidden",
              boxShadow:
                "0 20px 60px rgba(0,0,0,0.35)",
            }}
          >
            {/* Camera Header */}

            <div
              style={{
                padding:
                  "16px 18px",
                display:
                  "flex",
                alignItems:
                  "center",
                justifyContent:
                  "space-between",
                borderBottom:
                  "1px solid #E2E8F0",
              }}
            >
              <div>
                <p
                  style={{
                    margin: 0,
                    fontSize:
                      "15px",
                    fontWeight:
                      700,
                    color:
                      "#0F172A",
                  }}
                >
                  Take a Photo
                </p>

                <p
                  style={{
                    margin:
                      "3px 0 0",
                    fontSize:
                      "11px",
                    color:
                      "#94A3B8",
                  }}
                >
                  Capture the civic
                  issue clearly
                </p>
              </div>

              <button
                type="button"
                onClick={
                  closeCamera
                }
                style={{
                  width: "32px",
                  height:
                    "32px",
                  borderRadius:
                    "50%",
                  border:
                    "none",
                  backgroundColor:
                    "#F1F5F9",
                  color:
                    "#475569",
                  fontSize:
                    "20px",
                  cursor:
                    "pointer",
                  display:
                    "flex",
                  alignItems:
                    "center",
                  justifyContent:
                    "center",
                }}
              >
                ×
              </button>
            </div>

            {/* Live Camera */}

            <div
              style={{
                position:
                  "relative",
                width: "100%",
                aspectRatio:
                  "4 / 3",
                backgroundColor:
                  "#020617",
                overflow:
                  "hidden",
              }}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  width:
                    "100%",
                  height:
                    "100%",
                  objectFit:
                    "cover",
                  display:
                    "block",
                }}
              />

              {/* Camera frame */}

              <div
                style={{
                  position:
                    "absolute",
                  inset:
                    "12%",
                  border:
                    "2px solid rgba(255,255,255,0.65)",
                  borderRadius:
                    "14px",
                  pointerEvents:
                    "none",
                }}
              />

              <div
                style={{
                  position:
                    "absolute",
                  left: 0,
                  right: 0,
                  bottom:
                    "16px",
                  textAlign:
                    "center",
                  color:
                    "#FFFFFF",
                  fontSize:
                    "11px",
                  fontWeight:
                    500,
                  textShadow:
                    "0 1px 4px rgba(0,0,0,0.7)",
                  pointerEvents:
                    "none",
                }}
              >
                Position the issue
                inside the frame
              </div>
            </div>

            {/* Camera Controls */}

            <div
              style={{
                padding:
                  "18px",
                display:
                  "flex",
                alignItems:
                  "center",
                justifyContent:
                  "center",
                gap: "20px",
              }}
            >
              <button
                type="button"
                onClick={
                  closeCamera
                }
                style={{
                  padding:
                    "10px 18px",
                  borderRadius:
                    "10px",
                  border:
                    "1.5px solid #E2E8F0",
                  backgroundColor:
                    "#FFFFFF",
                  color:
                    "#475569",
                  fontSize:
                    "13px",
                  fontWeight:
                    600,
                  cursor:
                    "pointer",
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={
                  capturePhoto
                }
                style={{
                  width:
                    "62px",
                  height:
                    "62px",
                  borderRadius:
                    "50%",
                  border:
                    "5px solid #E0E7FF",
                  backgroundColor:
                    "#6366F1",
                  boxShadow:
                    "0 4px 14px rgba(99,102,241,0.35)",
                  cursor:
                    "pointer",
                  display:
                    "flex",
                  alignItems:
                    "center",
                  justifyContent:
                    "center",
                }}
                aria-label="Take photo"
              >
                <span
                  style={{
                    width:
                      "36px",
                    height:
                      "36px",
                    borderRadius:
                      "50%",
                    backgroundColor:
                      "#FFFFFF",
                  }}
                />
              </button>

              <div
                style={{
                  width:
                    "60px",
                  fontSize:
                    "11px",
                  color:
                    "#64748B",
                  textAlign:
                    "center",
                }}
              >
                {images.length +
                  1}
                /
                {MAX_IMAGES}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default IssueForm;