import React, { useState, useRef, useEffect } from 'react';

interface Option {
    id: number;
    name: string;
    subText?: string;
    image?: string;
}

interface SearchableSelectProps {
    options: Option[];
    value: number;
    onChange: (id: number) => void;
    onSearchChange?: (query: string) => void;
    placeholder: string;
    label?: string;
    disabled?: boolean;
    isLoading?: boolean;
    className?: string;
    error?: boolean;
}

const SearchableSelect: React.FC<SearchableSelectProps> = ({
    options,
    value,
    onChange,
    onSearchChange,
    placeholder,
    label,
    disabled = false,
    isLoading = false,
    className = "",
    error = false
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const dropdownRef = useRef<HTMLDivElement>(null);

    const selectedOption = options.find(opt => opt.id === value);

    // If onSearchChange is provided, we assume the parent handles filtering
    const filteredOptions = onSearchChange
        ? options
        : options.filter(opt =>
            opt.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (opt.subText && opt.subText.toLowerCase().includes(searchQuery.toLowerCase()))
        );

    useEffect(() => {
        if (onSearchChange) {
            onSearchChange(searchQuery);
        }
    }, [searchQuery, onSearchChange]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleToggle = () => {
        if (!disabled) {
            setIsOpen(!isOpen);
            if (!isOpen) setSearchQuery("");
        }
    };

    const handleSelect = (id: number) => {
        onChange(id);
        setIsOpen(false);
    };

    return (
        <div className={`custom-search-container ${className} ${disabled ? 'is-disabled' : ''} ${error ? 'has-error' : ''}`} ref={dropdownRef}>
            {label && <label className="custom-select-label">{label}</label>}

            <div
                className={`custom-select-trigger ${isOpen ? 'is-active' : ''} ${selectedOption ? 'is-filled' : ''}`}
                onClick={handleToggle}
            >
                <div className="trigger-content">
                    {selectedOption ? (
                        <div className="selected-info">
                            <div className="d-flex align-items-center justify-content-center">
                                {selectedOption.image && (
                                    <img src={selectedOption.image} alt="" className="trigger-img ms-2" onError={(e) => (e.currentTarget.style.display = 'none')} />
                                )}
                                <div className="d-flex flex-column align-items-center">
                                    <span className="selected-name">{selectedOption.name}</span>
                                    {selectedOption.subText && <span className="selected-subtext">{selectedOption.subText}</span>}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <span className="select-placeholder">{placeholder}</span>
                    )}
                </div>
                <i className={`fa fa-chevron-down trigger-arrow ${isOpen ? 'rotated' : ''}`}></i>
            </div>

            {isOpen && (
                <div className="custom-select-dropdown">
                    <div className="dropdown-search-box">
                        <i className={`fa ${isLoading ? 'fa-spinner fa-spin' : 'fa-search'} dropdown-search-icon`}></i>
                        <input
                            type="text"
                            autoFocus
                            placeholder="ابحث هنا..."
                            className="dropdown-search-input"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>
                    <div className="dropdown-options-list">
                        {isLoading ? (
                            <div className="dropdown-no-results">
                                جاري التحميل...
                            </div>
                        ) : filteredOptions.length > 0 ? (
                            filteredOptions.map(opt => (
                                <div
                                    key={opt.id}
                                    className={`dropdown-option-item ${opt.id === value ? 'is-selected' : ''}`}
                                    onClick={() => handleSelect(opt.id)}
                                >
                                    <div className="option-content-wrapper d-flex align-items-center w-100">
                                        {opt.image && (
                                            <img src={opt.image} alt="" className="option-img ms-2" onError={(e) => (e.currentTarget.style.display = 'none')} />
                                        )}
                                        <div className="option-info">
                                            <span className="option-main-name">{opt.name}</span>
                                            {opt.subText && <span className="option-extra-text">{opt.subText}</span>}
                                        </div>
                                    </div>
                                    {opt.id === value && <i className="fa fa-check selected-check"></i>}
                                </div>
                            ))
                        ) : (
                            <div className="dropdown-no-results">
                                <i className="fa fa-info-circle mb-2 d-block"></i>
                                لا توجد نتائج تطابق بحثك
                            </div>
                        )}
                    </div>
                </div>
            )}

            <style>{`
                .custom-search-container {
                    position: relative;
                    width: 100%;
                    font-family: inherit;
                }
                .custom-select-label {
                    display: block;
                    font-size: 0.75rem;
                    font-weight: 700;
                    margin-bottom: 0.25rem;
                    color: #7b809a;
                    margin-right: 4px;
                }
                .custom-select-trigger {
                    min-height: 42px;
                    padding: 0.5rem 1rem;
                    background-color: #fff;
                    border: 1px solid #d2d6da;
                    border-radius: 0.5rem;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    cursor: pointer;
                    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                    position: relative;
                }
                .custom-select-trigger:hover:not(.disabled) {
                    border-color: #b8bcc2;
                }
                .custom-select-trigger.is-active {
                    border-color: #e91e63;
                    box-shadow: 0 0 0 2px rgba(233, 30, 99, 0.1);
                }
                .has-error .custom-select-trigger {
                    border-color: #f44335;
                }
                .is-disabled .custom-select-trigger {
                    background-color: #f0f2f5;
                    cursor: not-allowed;
                    opacity: 0.7;
                    border-color: #d2d6da;
                }
                .trigger-content {
                    flex: 1;
                    overflow: hidden;
                    text-align: center;
                }
                .selected-info {
                    display: flex;
                    flex-direction: column;
                    line-height: 1.2;
                    align-items: center;
                    width: 100%;
                }
                .trigger-img {
                    width: 24px;
                    height: 24px;
                    border-radius: 4px;
                    object-fit: cover;
                }
                .option-img {
                    width: 32px;
                    height: 32px;
                    border-radius: 6px;
                    object-fit: cover;
                    background: #f8f9fa;
                }
                .option-content-wrapper {
                    z-index: 2;
                }
                .selected-name {
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: #344767;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .selected-subtext {
                    font-size: 0.7rem;
                    color: #7b809a;
                    margin-top: 1px;
                }
                .select-placeholder {
                    color: #adb5bd;
                    font-size: 0.875rem;
                }
                .trigger-arrow {
                    font-size: 0.75rem;
                    color: #7b809a;
                    margin-right: 10px;
                    transition: transform 0.3s ease;
                }
                .trigger-arrow.rotated {
                    transform: rotate(180deg);
                }
                .custom-select-dropdown {
                    position: absolute;
                    top: 100%;
                    left: 0;
                    right: 0;
                    z-index: 1080;
                    margin-top: 6px;
                    background: #fff;
                    border-radius: 0.75rem;
                    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
                    border: 1px solid rgba(0, 0, 0, 0.05);
                    overflow: hidden;
                    animation: dropdownFadeIn 0.2s ease-out;
                }
                @keyframes dropdownFadeIn {
                    from { opacity: 0; transform: translateY(-8px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .dropdown-search-box {
                    padding: 10px 15px;
                    background: #f8f9fa;
                    border-bottom: 1px solid #f0f2f5;
                    display: flex;
                    align-items: center;
                }
                .dropdown-search-icon {
                    color: #7b809a;
                    font-size: 0.85rem;
                    margin-left: 10px;
                }
                .dropdown-search-input {
                    flex: 1;
                    background: transparent !important;
                    border: none !important;
                    outline: none !important;
                    box-shadow: none !important;
                    font-size: 0.85rem;
                    color: #344767;
                    padding: 8px 0;
                    text-align: center;
                    width: 100%;
                }
                .dropdown-search-input:focus {
                    outline: none !important;
                    border: none !important;
                }
                .dropdown-options-list {
                    max-height: 280px;
                    overflow-y: auto;
                    padding: 5px 0;
                }
                .dropdown-option-item {
                    padding: 10px 16px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.2s;
                    position: relative;
                    margin: 2px 8px;
                    border-radius: 0.5rem;
                }
                .dropdown-option-item:hover {
                    background-color: #f0f2f5;
                }
                .dropdown-option-item.is-selected {
                    background-color: #e91e63 !important;
                    color: #fff !important;
                    box-shadow: 0 4px 6px -1px rgba(233, 30, 99, 0.4), 0 2px 4px -1px rgba(233, 30, 99, 0.06);
                }
                .option-info {
                    display: flex;
                    flex-direction: column;
                    text-align: center;
                    align-items: center;
                    width: 100%;
                    z-index: 2;
                }
                .option-main-name {
                    font-size: 0.875rem;
                    font-weight: 600;
                }
                .option-extra-text {
                    font-size: 0.725rem;
                    opacity: 0.9;
                    margin-top: 2px;
                }
                .is-selected .option-main-name, .is-selected .option-extra-text {
                    color: #fff !important;
                }
                .selected-check {
                    font-size: 0.75rem;
                    color: #fff;
                    position: absolute;
                    left: 15px;
                    top: 50%;
                    transform: translateY(-50%);
                    z-index: 3;
                }
                .dropdown-no-results {
                    padding: 24px;
                    text-align: center;
                    color: #7b809a;
                    font-size: 0.875rem;
                }
                /* Custom Scrollbar */
                .dropdown-options-list::-webkit-scrollbar {
                    width: 5px;
                }
                .dropdown-options-list::-webkit-scrollbar-track {
                    background: transparent;
                }
                .dropdown-options-list::-webkit-scrollbar-thumb {
                    background: #d2d6da;
                    border-radius: 10px;
                }
                .dropdown-options-list::-webkit-scrollbar-thumb:hover {
                    background: #adb5bd;
                }
            `}</style>
        </div>
    );
};

export default SearchableSelect;
