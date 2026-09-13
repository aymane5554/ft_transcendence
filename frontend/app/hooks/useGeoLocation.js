"use client";

import { useEffect, useState } from "react";

export default function useGeoLocation(setLocation) {
    useEffect(() => {
        if (!navigator.geolocation) {
            console.error("Geolocation is not supported by this browser.");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                
                setLocation([lat, lon])
            },
            (error) => {
                console.error("Geolocation error:", error.message);
            }
        );
    }, []);
}