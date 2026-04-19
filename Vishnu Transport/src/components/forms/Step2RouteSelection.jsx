import React from 'react';
import { Bus, MapPin, Users, IndianRupee, ChevronDown, AlertTriangle } from 'lucide-react';
import LoadingSpinner from '../common/LoadingSpinner';

const Step2RouteSelection = ({
  data, onChange, errors,
  routes, boardingPoints, loadingRoutes, loadingPoints,
}) => {
  const selectedRoute = routes.find((r) => r._id === data.route);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center">
          <Bus className="w-5 h-5 text-violet-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Route Selection</h2>
          <p className="text-sm text-slate-500">Choose your bus route and boarding point</p>
        </div>
      </div>

      {/* Route Selection */}
      <div className="form-group">
        <label className="form-label">Bus Route <span className="text-red-500">*</span></label>
        {loadingRoutes ? (
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner text="Loading routes..." />
          </div>
        ) : routes.length === 0 ? (
          <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            No routes available for the selected college.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {routes.map((route) => {
              const isFull = route.availableSeats <= 0;
              const isSelected = data.route === route._id;
              return (
                <label
                  key={route._id}
                  className={`relative flex flex-col p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    isFull
                      ? 'border-slate-200 bg-slate-50 opacity-60 cursor-not-allowed'
                      : isSelected
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-slate-200 hover:border-primary-300 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="route"
                    value={route._id}
                    disabled={isFull}
                    checked={isSelected}
                    onChange={() => {
                      onChange('route', route._id);
                      onChange('boardingPoint', '');
                    }}
                    className="sr-only"
                  />
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900 text-sm">{route.routeName}</p>
                      <p className="text-xs text-slate-500 mt-0.5">Route # {route.routeNumber}</p>
                    </div>
                    {isSelected && !isFull && (
                      <div className="w-5 h-5 rounded-full bg-primary-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <div className="w-2 h-2 rounded-full bg-white" />
                      </div>
                    )}
                    {isFull && (
                      <span className="text-xs font-semibold text-red-600 bg-red-100 px-2 py-0.5 rounded-full flex-shrink-0">Full</span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 mt-3 text-xs text-slate-600">
                    <span className="flex items-center gap-1">
                      <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                      <strong className="text-emerald-700">₹{route.fare?.toLocaleString('en-IN')}</strong>/{route.fareType}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-blue-500" />
                      <span className={isFull ? 'text-red-600 font-semibold' : 'text-blue-700 font-semibold'}>
                        {route.availableSeats} seats left
                      </span>
                    </span>
                  </div>

                  {route.busNumber && (
                    <p className="text-xs text-slate-400 mt-1.5">Bus: {route.busNumber}</p>
                  )}
                </label>
              );
            })}
          </div>
        )}
        {errors.route && <p className="form-error">{errors.route}</p>}
      </div>

      {/* Boarding Point Selection */}
      {data.route && (
        <div className="form-group">
          <label className="form-label">Boarding Point <span className="text-red-500">*</span></label>
          {loadingPoints ? (
            <div className="flex items-center justify-center py-4">
              <LoadingSpinner text="Loading boarding points..." />
            </div>
          ) : boardingPoints.length === 0 ? (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm">
              No boarding points found for this route.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {boardingPoints.map((point) => (
                <label
                  key={point._id}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                    data.boardingPoint === point._id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-slate-200 hover:border-primary-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="boardingPoint"
                    value={point._id}
                    checked={data.boardingPoint === point._id}
                    onChange={() => onChange('boardingPoint', point._id)}
                    className="sr-only"
                  />
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center mt-0.5 flex-shrink-0 ${
                    data.boardingPoint === point._id ? 'border-primary-600' : 'border-slate-300'
                  }`}>
                    {data.boardingPoint === point._id && (
                      <div className="w-2 h-2 rounded-full bg-primary-600" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 text-sm">{point.pointName}</p>
                    {point.landmark && <p className="text-xs text-slate-500 mt-0.5">{point.landmark}</p>}
                    {point.pickupTime && (
                      <p className="text-xs text-primary-600 font-medium mt-1">Pickup: {point.pickupTime}</p>
                    )}
                  </div>
                </label>
              ))}
            </div>
          )}
          {errors.boardingPoint && <p className="form-error">{errors.boardingPoint}</p>}
        </div>
      )}

      {/* Fare summary */}
      {selectedRoute && (
        <div className="bg-gradient-to-br from-primary-50 to-blue-50 border border-primary-200 rounded-xl p-4">
          <h3 className="font-semibold text-primary-900 text-sm mb-3">Route Summary</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-slate-500">Route</p>
              <p className="font-semibold text-slate-800 text-sm">{selectedRoute.routeName}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Available Seats</p>
              <p className="font-semibold text-emerald-700 text-sm">{selectedRoute.availableSeats} / {selectedRoute.totalSeats}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Fare Amount</p>
              <p className="font-bold text-primary-700 text-lg">₹{selectedRoute.fare?.toLocaleString('en-IN')}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Fare Type</p>
              <p className="font-semibold text-slate-800 text-sm capitalize">{selectedRoute.fareType}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Step2RouteSelection;
