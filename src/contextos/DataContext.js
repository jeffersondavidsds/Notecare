import React, { createContext, useContext, useState, useEffect } from 'react';
import { initialPatients } from '../dados/mockData';

const DataContext = createContext();

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData deve ser usado dentro de DataProvider');
  }
  return context;
};

export const DataProvider = ({ children }) => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  // Carregar dados do localStorage ou usar mock data
  useEffect(() => {
    const savedPatients = localStorage.getItem('imhomecare_patients');
    if (savedPatients) {
      setPatients(JSON.parse(savedPatients));
    } else {
      setPatients(initialPatients);
    }
    setLoading(false);
  }, []);

  // Salvar no localStorage sempre que houver mudança
  useEffect(() => {
    if (patients.length > 0) {
      localStorage.setItem('imhomecare_patients', JSON.stringify(patients));
    }
  }, [patients]);

  // CRUD de Pacientes
  const addPatient = (patientData) => {
    const newPatient = {
      id: Date.now(),
      emoji: '🧓',
      activities: [],
      ...patientData
    };
    setPatients(prev => [...prev, newPatient]);
    return newPatient;
  };

  const updatePatient = (patientId, updatedData) => {
    setPatients(prev =>
      prev.map(patient =>
        patient.id === patientId
          ? { ...patient, ...updatedData }
          : patient
      )
    );
  };

  const deletePatient = (patientId) => {
    setPatients(prev => prev.filter(patient => patient.id !== patientId));
  };

  const getPatientById = (patientId) => {
    return patients.find(patient => patient.id === patientId);
  };

  // CRUD de Atividades
  const addActivity = (patientId, activityData) => {
    const newActivity = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...activityData
    };

    setPatients(prev =>
      prev.map(patient =>
        patient.id === patientId
          ? {
              ...patient,
              activities: [newActivity, ...patient.activities]
            }
          : patient
      )
    );

    return newActivity;
  };

  const updateActivity = (patientId, activityId, updatedData) => {
    setPatients(prev =>
      prev.map(patient =>
        patient.id === patientId
          ? {
              ...patient,
              activities: patient.activities.map(activity =>
                activity.id === activityId
                  ? { ...activity, ...updatedData }
                  : activity
              )
            }
          : patient
      )
    );
  };

  const deleteActivity = (patientId, activityId) => {
    setPatients(prev =>
      prev.map(patient =>
        patient.id === patientId
          ? {
              ...patient,
              activities: patient.activities.filter(
                activity => activity.id !== activityId
              )
            }
          : patient
      )
    );
  };

  // Estatísticas
  const getStats = () => {
    const totalPatients = patients.length;
    const today = new Date().toDateString();
    
    let todayActivitiesCount = 0;
    let pendingActivitiesCount = 2; // Mock - pode ser calculado de forma mais complexa

    patients.forEach(patient => {
      const todayActivities = patient.activities.filter(
        activity => new Date(activity.date).toDateString() === today
      );
      todayActivitiesCount += todayActivities.length;
    });

    return {
      totalPatients,
      todayActivitiesCount,
      pendingActivitiesCount
    };
  };

  // Todas as atividades (de todos os pacientes)
  const getAllActivities = () => {
    const allActivities = [];
    
    patients.forEach(patient => {
      patient.activities.forEach(activity => {
        allActivities.push({
          ...activity,
          patientId: patient.id,
          patientName: patient.name
        });
      });
    });

    return allActivities.sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );
  };

  const value = {
    patients,
    loading,
    addPatient,
    updatePatient,
    deletePatient,
    getPatientById,
    addActivity,
    updateActivity,
    deleteActivity,
    getStats,
    getAllActivities
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};
