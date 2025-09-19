

import { nanoid } from 'nanoid';
import React, { useState, useEffect } from 'react';

const Home = () => {
    const [originalUrl, setOriginalUrl] = useState('');
    const [validityPeriod, setValidityPeriod] = useState('');
    const [shortUrls, setShortUrls] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [copyMessage, setCopyMessage] = useState('');

    useEffect(() => {
        const savedUrls = localStorage.getItem('shortUrls');
        if (savedUrls) {
            const urls = JSON.parse(savedUrls);
            // Filter out expired URLs
            const validUrls = urls.filter(url => {
                if (!url.expiresAt) return true; // No expiry set
                return new Date() < new Date(url.expiresAt);
            });
            setShortUrls(validUrls);
            // Update localStorage if any URLs were removed
            if (validUrls.length !== urls.length) {
                localStorage.setItem('shortUrls', JSON.stringify(validUrls));
            }
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('shortUrls', JSON.stringify(shortUrls));
    }, [shortUrls]);

    const generateShortCode = () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let result = '';
        for (let i = 0; i < 6; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    };


    const isValidUrl = (string) => {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    };

    const handleShortenUrl = async () => {
        setError('');
        setCopyMessage('');

        if (!originalUrl.trim()) {
            setError('Please enter a URL');
            return;
        }

        let urlToShorten = originalUrl.trim();
        if (!urlToShorten.startsWith('http://') && !urlToShorten.startsWith('https://')) {
            urlToShorten = 'https://' + urlToShorten;
        }

        if (!isValidUrl(urlToShorten)) {
            setError('Please enter a valid URL');
            return;
        } 

        // Parse validity period or use default 30 minutes
        let validityMinutes = 30; // Default 30 minutes
        if (validityPeriod.trim()) {
            const parsedValidity = parseInt(validityPeriod.trim());
            if (isNaN(parsedValidity) || parsedValidity <= 0) {
                setError('Please enter a valid validity period in minutes');
                return;
            }
            validityMinutes = parsedValidity;
        }

        setLoading(true);

        setTimeout(() => {
            const shortCode = generateShortCode();
            const shortUrl = `https://short.ly/${shortCode}`;
            const now = new Date();
            const expiresAt = new Date(now.getTime() + validityMinutes * 60000); // Add minutes in milliseconds
            
            const newUrl = {
                id: nanoid(),
                original: urlToShorten,
                short: shortUrl,
                code: shortCode,
                clicks: 0,
                createdAt: new Date().toLocaleDateString(),
                expiresAt: expiresAt.toISOString(),
                validityMinutes: validityMinutes
            };

            setShortUrls(prev => [newUrl, ...prev]);
            setOriginalUrl('');
            setValidityPeriod('');
            setLoading(false);
        }, 1000);
    };

   

    const deleteUrl = (id) => {
        setShortUrls(prev => prev.filter(url => url.id !== id));
    };

    const formatExpiryTime = (expiresAt) => {
        if (!expiresAt) return 'No expiry';
        const expiry = new Date(expiresAt);
        const now = new Date();
        
        if (expiry < now) return 'Expired';
        
        const diffMs = expiry - now;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);
        
        if (diffDays > 0) return `Expires in ${diffDays} day(s)`;
        if (diffHours > 0) return `Expires in ${diffHours} hour(s)`;
        return `Expires in ${diffMins} minute(s)`;
    };

    return (
        <div className="url-shortener">
            <div className="container">
                <div className="header">
                    <h1>URL Shortener</h1>
                    <p>Shorten your long URLs quickly and easily</p>
                </div>

                <div className="shortener-form">
                    <div className="input-group">
                        <input
                            type="text"
                            placeholder="Enter your URL here..."
                            value={originalUrl}
                            onChange={(e) => setOriginalUrl(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleShortenUrl()}
                            className={error ? 'error' : ''}
                        />
                        <input
                            type="number"
                            placeholder="Validity (minutes) - default: 30"
                            value={validityPeriod}
                            onChange={(e) => setValidityPeriod(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleShortenUrl()}
                            className="validity-input"
                            min="1"
                        />
                        <button
                            onClick={handleShortenUrl}
                            disabled={loading}
                            className="shorten-btn"
                        >
                            {loading ? 'Shortening...' : 'Shorten URL'}
                        </button>
                    </div>
                    {error && <div className="error-message">{error}</div>}
                    {copyMessage && <div className="copy-message">{copyMessage}</div>}
                </div>

                {shortUrls.length > 0 && (
                    <div className="urls-list">
                        <h2>Your Shortened URLs</h2>
                        <div className="urls-container">
                            {shortUrls.map((url) => (
                                <div key={url.id} className="url-item">
                                    <div className="url-info">
                                        <div className="short-url">
                                            <span className="label">Short URL:</span>
                                            <a href={url.original} target="_blank" rel="noopener noreferrer">
                                                {url.short}
                                            </a>
                                        </div>
                                        <div className="original-url">
                                            <span className="label">Original:</span>
                                            <span className="url-text">{url.original}</span>
                                        </div>
                                        <div className="url-meta">
                                            <span>Created: {url.createdAt}</span>
                                            <span>Clicks: {url.clicks}</span>
                                            <span className={new Date(url.expiresAt) < new Date() ? 'expired' : 'expiry'}>
                                                {formatExpiryTime(url.expiresAt)}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="url-actions">
                                       
                                        <button
                                            onClick={() => deleteUrl(url.id)}
                                            className="delete-btn"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;