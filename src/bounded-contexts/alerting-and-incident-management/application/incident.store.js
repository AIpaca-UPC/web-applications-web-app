import {defineStore} from "pinia";
import {computed, ref} from "vue";
import { IncidentsApi } from "../infrastructure/incident-api.js";
import { IncidentAssembler } from "../infrastructure/incident.assembler.js";
import { DelayAssembler } from "../infrastructure/delay.assembler.js";


const incidentsApi = new IncidentsApi();

const useIncidentStore = defineStore("incident", () =>{

    const delays = ref([]);
    const incidents = ref([]);
    const errors = ref([]);
    const incidentsLoaded = ref(false);
    const delaysLoaded = ref(false);

    const incidentsCount = computed(() => { return incidentsLoaded.value ? incidents.value.length : 0})
    const delaysCount = computed(() => { return delaysLoaded.value ? delays.value.length : 0})

    function fetchIncidents() {
        incidentsApi.getIncidents().then((response) => {
            incidents.value = IncidentAssembler.toEntitiesFromResponse(response);
            incidentsLoaded.value = true;
        }).catch((error) => {
            errors.value.push(error);
        });
    }

    function fetchDelays() {
        incidentsApi.getDelays().then((response) => {
            delays.value = DelayAssembler.toEntitiesFromResponse(response);
            delaysLoaded.value = true;
        }).catch((error) => {
            errors.value.push(error);
        });
    }

    function addIncident(incident){
        incidentsApi.createIncident(incident).then((response) => {
            const resource = response.data;
            const newIncident = IncidentAssembler.toEntityFormResource(resource);
            incidents.value.unshift(newIncident);
        }).catch((error) => {
            errors.value.push(error);
        })
    }

    function addDelay(delay){
        incidentsApi.createDelay(delay).then((response) => {
            const resource = response.data;
            const newDelay = DelayAssembler.toEntityFormResource(resource);
            delays.value.unshift(newDelay);
        }).catch((error) => {
            errors.value.push(error);
        })
    }

    function getIncidentById(id){
        let idNum = typeof id === 'number' ? id : parseInt(id);
        return incidents.value.find((incident) => incident["id"] === idNum);
    }

    function getDelayById(id){
        let idNum = typeof id === 'number' ? id : parseInt(id);
        return delays.value.find((delay) => delay["id"] === idNum);
    }

    function updateIncident(incident){
        incidentsApi.updateIncident(incident).then((response) => {
            const resource = response.data;
            const updatedIncident = IncidentAssembler.toEntityFormResource(resource);
            const index = incidents.value.findIndex(candidate => candidate.id === updatedIncident.id);
            if (index !== -1) incidents.value[index] = updatedIncident;
        }).catch((error) => {
            errors.value.push(error);
        })
    }

    function updateDelay(delay){
        incidentsApi.updateDelay(delay).then((response) => {
            const resource = response.data;
            const updatedDelay = DelayAssembler.toEntityFormResource(resource);
            const index = delays.value.findIndex(candidate => candidate.id === updatedDelay.id);
            if (index !== -1) delays.value[index] = updatedDelay;
        }).catch((error) => {
            errors.value.push(error);
        })
    }

    function deleteIncident(incident) {
        incidentsApi.deleteIncident(incident.id).then(() => {
            const index = incidents.value.findIndex(candidate => candidate.id === incident.id);
            if (index !== -1) incidents.value.splice(index, 1);
        }).catch((error) => {
            errors.value.push(error);
        });
    }

    function deleteDelay(delay){
        incidentsApi.deleteDelay(delay.id).then(() => {
            const index = delays.value.findIndex(candidate => candidate.id === delay.id);
            if (index !== -1) delays.value.splice(index, 1);
        }).catch((error) => {
            errors.value.push(error);
        });
    }

    return {
        incidents,
        delays,
        errors,
        incidentsLoaded,
        delaysLoaded,
        delaysCount,
        incidentsCount,
        fetchIncidents,
        fetchDelays,
        getIncidentById,
        getDelayById,
        addIncident,
        addDelay,
        updateIncident,
        updateDelay,
        deleteIncident,
        deleteDelay,
    }

});

export default useIncidentStore;