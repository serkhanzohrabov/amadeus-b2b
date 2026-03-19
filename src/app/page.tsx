"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import styles from "./page.module.css";

export default function Home() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const mountPoint = canvasRef.current;
    if (!mountPoint) {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 10, 34);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountPoint.appendChild(renderer.domElement);

    const gridSize = 220;
    const segmentCount = 220;
    const geometry = new THREE.PlaneGeometry(
      gridSize,
      gridSize,
      segmentCount,
      segmentCount
    );

    const pointTexture = new THREE.CanvasTexture(createDotTexture());
    const material = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.17,
      transparent: true,
      opacity: 0.76,
      map: pointTexture,
      alphaTest: 0.25,
      depthWrite: false,
    });

    const points = new THREE.Points(geometry, material);
    points.rotation.x = -Math.PI / 2.3;
    points.position.y = -8;
    scene.add(points);

    const basePositions = geometry.attributes.position.array.slice();
    const positionAttribute = geometry.attributes.position;
    const clock = new THREE.Clock();
    let animationFrame = 0;

    const animate = () => {
      const elapsed = clock.getElapsedTime();
      const positions = positionAttribute.array;

      for (let i = 0; i < positions.length; i += 3) {
        const x = basePositions[i];
        const y = basePositions[i + 1];

        positions[i + 2] =
          Math.sin(x * 0.1 + elapsed * 1.2) * 2.8 +
          Math.cos(y * 0.14 + elapsed * 1.6) * 2.4;
      }

      positionAttribute.needsUpdate = true;
      points.rotation.z = Math.sin(elapsed * 0.15) * 0.08;
      renderer.render(scene, camera);
      animationFrame = window.requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", handleResize);
      geometry.dispose();
      material.dispose();
      pointTexture.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === mountPoint) {
        mountPoint.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    if (!isModalOpen) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsModalOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isModalOpen]);

  return (
    <div className={styles.page}>
      <div className={styles.background} ref={canvasRef} />
      <div className={styles.overlay} />

      <header className={styles.header}>
        <div className={styles.brand}>Amadeus</div>
        <nav className={styles.nav}>
          <a href="#about">ABOUT</a>
          <a href="#about">SERVICES</a>
          <a href="#about">CONTACT</a>
        </nav>
        <a className={styles.signIn} href="#about">
          SIGN IN
        </a>
      </header>

      <main className={styles.main}>
        <section className={styles.hero} id="about">
          <span className={styles.badge}>BETA RELEASE</span>
          <h1>
            Unlock your
            <br />
            <em>future growth</em>
          </h1>
          <p>
          Amadeus AI Consulting helps rent-a-car businesses optimize sales and operations through AI-powered automation.
          </p>
          <button
            className={styles.cta}
            type="button"
            onClick={() => setIsModalOpen(true)}
          >
            [ CONTACT US ]
          </button>
        </section>
      </main>

      {isModalOpen && (
        <div className={styles.modalBackdrop} onClick={() => setIsModalOpen(false)}>
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-modal-title"
            onClick={(event) => event.stopPropagation()}
            id="modal"
          >
            <div className={styles.modalVisual}>
              <div className={styles.burjHologram} aria-hidden="true" />
              <div className={styles.carLines}>
                <span />
                <span />
              </div>
            </div>

            <button
              className={styles.closeButton}
              type="button"
              onClick={() => setIsModalOpen(false)}
              aria-label="Close modal"
            >
              ×
            </button>

            <div className={styles.modalContent}>
              
              <p>
                Оставьте данные о вашем бизнесе, и мы подготовим AI-решение под
                вашу задачу.
              </p>

              <form className={styles.form}>
                <div className={styles.formRow}>
                  <label>
                    Имя владельца
                    <input type="text" name="ownerName" required />
                  </label>
                  <label>
                    Компания
                    <input type="text" name="companyName" required />
                  </label>
                </div>

                <div className={styles.formRow}>
                  <label>
                    Email
                    <input type="email" name="email" required />
                  </label>
                  <label>
                    Телефон / WhatsApp
                    <input type="tel" name="phone" required />
                  </label>
                </div>

                <label>
                  Сфера бизнеса
                  <input
                    type="text"
                    name="businessType"
                    placeholder="Например: Rent a Car, Auto Dealer, Real Estate"
                  />
                </label>

                <label>
                  Подробно о вашем бизнесе и задачах
                  <textarea
                    name="businessDetails"
                    rows={5}
                    placeholder="Опишите текущий процесс продаж, объем заявок, где теряются лиды, какие задачи хотите автоматизировать."
                    required
                  />
                </label>

                <button className={styles.submitButton} type="submit">
                  [ SEND REQUEST ]
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function createDotTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d");

  if (!context) {
    return canvas;
  }

  context.fillStyle = "black";
  context.fillRect(0, 0, 64, 64);
  context.beginPath();
  context.arc(32, 32, 18, 0, Math.PI * 2);
  context.fillStyle = "white";
  context.fill();

  return canvas;
}
