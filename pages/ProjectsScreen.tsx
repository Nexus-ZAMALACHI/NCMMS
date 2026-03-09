
import React, { useState, useEffect } from 'react';
import { Project, Building, Unit, Machine } from '../types';
import * as api from '../services/mockApiService';
import { BuildingStorefrontIcon, ChevronDownIcon } from '../components/icons';

interface ExpandableRowProps {
    item: { id: string, name: string };
    level: number;
    fetchChildren: () => Promise<any[]>;
    renderChild: (child: any) => React.ReactNode;
}

const ExpandableRow: React.FC<ExpandableRowProps> = ({ item, level, fetchChildren, renderChild }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [children, setChildren] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const handleToggle = async () => {
        if (!isOpen && children.length === 0) {
            setLoading(true);
            const childData = await fetchChildren();
            setChildren(childData);
            setLoading(false);
        }
        setIsOpen(!isOpen);
    };

    const indentStyle = { paddingLeft: `${level * 24}px` };

    return (
        <>
            <tr className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 ${level > 0 ? 'bg-gray-50 dark:bg-gray-800/50' : 'bg-white dark:bg-gray-800'}`}>
                <td className="px-6 py-3" style={indentStyle}>
                    <div className="flex items-center">
                        <button onClick={handleToggle} className="mr-2 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-0">
                            <ChevronDownIcon className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                        <span className="font-medium text-gray-800 dark:text-gray-200">{item.name}</span>
                    </div>
                </td>
            </tr>
            {isOpen && (
                <>
                    {loading && <tr><td colSpan={1} className="pl-12 text-sm text-gray-500">Loading...</td></tr>}
                    {children.map(child => renderChild(child))}
                </>
            )}
        </>
    );
};

const ProjectsScreen: React.FC = () => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const projectsData = await api.fetchAllProjects();
                setProjects(projectsData);
            } catch (error) {
                console.error("Failed to load projects", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const fetchBuildingsForProject = (projectId: string) => api.fetchBuildingsByProject(projectId);
    const fetchUnitsForBuilding = (buildingId: string) => api.fetchUnitsByBuilding(buildingId);
    const fetchMachinesForUnit = (unitId: string) => api.fetchMachinesByUnit(unitId);
    
    if (loading) return <div>Loading projects...</div>;

    return (
        <div>
            <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">
                <BuildingStorefrontIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                Projects
            </h1>

            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr><th scope="col" className="px-6 py-3">Project / Building / Unit / Asset Hierarchy</th></tr>
                    </thead>
                    <tbody>
                        {projects.map(project => (
                            <ExpandableRow
                                key={project.id}
                                item={project}
                                level={0}
                                fetchChildren={() => fetchBuildingsForProject(project.id)}
                                renderChild={(building: Building) => (
                                    <ExpandableRow
                                        key={building.id}
                                        item={building}
                                        level={1}
                                        fetchChildren={() => fetchUnitsForBuilding(building.id)}
                                        renderChild={(unit: Unit) => (
                                            <ExpandableRow
                                                key={unit.id}
                                                item={unit}
                                                level={2}
                                                fetchChildren={() => fetchMachinesForUnit(unit.id)}
                                                renderChild={(machine: Machine) => (
                                                    <tr key={machine.id} className="bg-gray-100 dark:bg-gray-900/50">
                                                        <td className="px-6 py-2" style={{ paddingLeft: '96px' }}>
                                                            <span className="text-gray-600 dark:text-gray-400">{machine.name}</span>
                                                        </td>
                                                    </tr>
                                                )}
                                            />
                                        )}
                                    />
                                )}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ProjectsScreen;
