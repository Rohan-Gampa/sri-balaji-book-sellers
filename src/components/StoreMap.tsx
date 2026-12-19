import React, { useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useApiLoadingStatus,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import { StoreInfo } from '../types/store';

interface StoreMapProps {
  storeInfo: StoreInfo;
}

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

const MapCanvas: React.FC<{ storeInfo: StoreInfo }> = ({ storeInfo }) => {
  const status = useApiLoadingStatus();
  const [infoOpen, setInfoOpen] = useState(true);

  const center = { lat: storeInfo.mapLat, lng: storeInfo.mapLng };
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${storeInfo.shopName}, ${storeInfo.addressLine1}, ${storeInfo.cityState}`
  )}`;

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="h-[340px] sm:h-[380px] w-full flex flex-col items-center justify-center bg-[#F2EFE9] p-6 text-center rounded-xl border border-[#E6E2D8]">
        <MapPin className="w-8 h-8 text-[#1B365D] mb-2" aria-hidden="true" />
        <p className="font-semibold text-[#1E242B] mb-1">{storeInfo.shopName}</p>
        <p className="text-sm text-[#5A626D] max-w-xs mb-4">
          Interactive map preview is temporarily unavailable. Open our location directly in Google Maps.
        </p>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#1B365D] hover:bg-[#142947] rounded-md transition-colors"
        >
          Open in Google Maps
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <div className="h-[340px] sm:h-[380px] w-full rounded-xl overflow-hidden border border-[#E6E2D8] bg-[#F2EFE9]">
      <GoogleMap
        defaultCenter={center}
        defaultZoom={15}
        mapId="DEMO_MAP_ID"
        gestureHandling="cooperative"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <AdvancedMarker
          position={center}
          title={storeInfo.shopName}
          onClick={() => setInfoOpen((prev) => !prev)}
        >
          <Pin background="#1B365D" borderColor="#FFFFFF" glyphColor="#FFFFFF" />
        </AdvancedMarker>

        {infoOpen && (
          <InfoWindow position={center} onCloseClick={() => setInfoOpen(false)}>
            <div className="p-1 max-w-[220px] text-[#1E242B]">
              <p className="font-semibold text-sm text-[#1B365D]">{storeInfo.shopName}</p>
              <p className="text-xs text-[#5A626D] mt-0.5 leading-snug">
                {storeInfo.addressLine1}, {storeInfo.cityState}
              </p>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B365D] hover:underline mt-2"
              >
                Get directions
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
};

export const StoreMap: React.FC<StoreMapProps> = ({ storeInfo }) => {
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${storeInfo.shopName}, ${storeInfo.addressLine1}, ${storeInfo.cityState}`
  )}`;

  if (!MAPS_API_KEY) {
    return (
      <div className="h-[340px] sm:h-[380px] w-full flex flex-col items-center justify-center bg-[#F2EFE9] p-6 text-center rounded-xl border border-[#E6E2D8]">
        <MapPin className="w-8 h-8 text-[#1B365D] mb-2" aria-hidden="true" />
        <p className="font-semibold text-[#1E242B] mb-1">{storeInfo.shopName}</p>
        <p className="text-sm text-[#5A626D] max-w-xs mb-4">
          {storeInfo.addressLine1}, {storeInfo.cityState}
        </p>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#1B365D] hover:bg-[#142947] rounded-md transition-colors"
        >
          Open in Google Maps
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      libraries={['marker']}
      language="en"
      region="IN"
    >
      <MapCanvas storeInfo={storeInfo} />
    </APIProvider>
  );
};
