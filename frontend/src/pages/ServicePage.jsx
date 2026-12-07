import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import ServiceDemoForm from "../components/ServiceDemoForm";
import "./ServicePages.css";

function asText(value) {
    return Array.isArray(value) ? value.join("") : value || "";
}

function setHeadTag(selector, tagName, identity, attribute, value) {
    if (!value) return () => {};
    let element = document.head.querySelector(selector);
    const created = !element;
    if (created) {
        element = document.createElement(tagName);
        Object.entries(identity).forEach(([key, val]) => element.setAttribute(key, val));
        document.head.appendChild(element);
    }
    const previous = element.getAttribute(attribute);
    element.setAttribute(attribute, value);
    return () => {
        if (created) element.remove();
        else if (previous === null) element.removeAttribute(attribute);
        else element.setAttribute(attribute, previous);
    };
}

export default function ServicePage({ page }) {
    const rootRef = useRef(null);
    const [mountNode, setMountNode] = useState(null);
    const html = asText(page?.html);
    const css = asText(page?.css);
    const seo = page?.seo;

    useEffect(() => {
        if (!page) return;
        if (rootRef.current) {
            rootRef.current.innerHTML = html;
            setMountNode(rootRef.current.querySelector('[data-service-form="true"]'));
        }
        return () => setMountNode(null);
    }, [page, html]);

    useEffect(() => {
        if (!page) return;
        const previousTitle = document.title;
        document.title = seo?.title || `${page.title || "Services"} | Accutech ERP`;
        const cleanups = [
            setHeadTag('meta[name="description"]', 'meta', { name: 'description' }, 'content', seo?.description),
            setHeadTag('link[rel="canonical"]', 'link', { rel: 'canonical' }, 'href', seo?.canonical),
        ];
        return () => {
            cleanups.forEach(cleanup => cleanup());
            document.title = previousTitle;
        };
    }, [page, seo]);

    if (!page) return <div>Service not found.</div>;

    return (
        <div className="service-page-root">
            {css && <style>{css}</style>}
            <div ref={rootRef} />
            {mountNode && createPortal(
                <ServiceDemoForm service={page.title} />,
                mountNode
            )}
        </div>
    );
}
