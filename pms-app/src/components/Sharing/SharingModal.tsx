import { type FC, useState } from 'react';

import type { AccordionControlProps, AccordionPanelProps, AutocompleteProps } from '@mantine/core';
import {
    Accordion,
    // Badge,
    Autocomplete,
    Button,
    // Select,
    // SelectProps,
    // getRadius,
    Flex,
    Modal,
    Text,
} from '@mantine/core';

import { useUnit } from 'effector-react';

import { styled } from 'styled-components';

import { $users } from '~/store/private/model';
import { sharingModel } from '~/store/project-sharing';

import type { ShortUserInfo } from '~/api/user/contracts';

import { pluralizeRu } from '~/utils/stringUtils';

import { Loader } from '~/components/LoginScreen/Loader';
import { UserAvatar } from '~/components/UserAvatar';
import { UserAvatarGroup } from '~/components/UserAvatarGroup';

import LockClosedIcon from '~/assets/icons/lock-closed.svg?react';
// import LinkIcon from '~/assets/icons/link.svg?react';
import UserGroupIcon from '~/assets/icons/user-group.svg?react';

const AccordionControl: FC<AccordionControlProps & { sharedWith: ShortUserInfo[] }> = ({
    sharedWith,
    ...props
}) => (
    <Flex justify="space-between" align="center" style={{ width: '100%' }}>
        <Accordion.Control {...props}>
            <ControlLeftContent>
                <UserGroupIcon />
                <Text>Участникам</Text>
            </ControlLeftContent>
        </Accordion.Control>
        <UserAvatarGroup users={sharedWith} size="sm" max={6} />
    </Flex>
);

const AccordionPanel: FC<AccordionPanelProps & { sharedWith: ShortUserInfo[] }> = ({
    sharedWith,
    ...props
}) => (
    <StyledAccordionPanel {...props}>
        <ActionRow>
            <Text
                style={{
                    flexGrow: 1,
                    fontSize: '12px',
                    fontWeight: '400',
                    color: '#868e96',
                }}
            >
                {pluralizeRu(sharedWith.length, ['человек', 'человека', 'человек'])}
            </Text>
            {/* <StyledSelect
                        data={['Назначить права всем', 'Себе', 'Тест']}
                        defaultValue="Назначить права всем"
                        style={{ width: '200px', flexShrink: 0 }}
                    /> */}
        </ActionRow>
        {props.children}
    </StyledAccordionPanel>
);

export const SharingModal: FC = () => {
    const {
        isOpen,
        onClose,

        projectLoading,
        projectInfo,
        allUsers,

        userToShareWith,
        setUserToShareWith,
        handleShareWithUser,
        sharingLoading,

        handleUpdateProjectPrivacy,
        privacyUpdateLoading,

        error,
    } = useUnit({
        isOpen: sharingModel.modal.$isOpen,
        onClose: sharingModel.modal.close,

        projectLoading: sharingModel.$isLoading,
        projectInfo: sharingModel.$projectInfo,
        allUsers: $users,

        userToShareWith: sharingModel.share.$userToShare,
        setUserToShareWith: sharingModel.share.userToShareChanged,
        sharingLoading: sharingModel.share.$isLoading,

        handleShareWithUser: sharingModel.share.updateInitiated,
        handleUpdateProjectPrivacy: sharingModel.updatePrivacy.updateInitiated,
        privacyUpdateLoading: sharingModel.updatePrivacy.$isLoading,

        error: sharingModel.$error,
    });
    const [accordionValue, setAccordionValue] = useState<string | null>(null);

    const sharedWith = projectInfo?.members ?? [];

    const mappedAllUsersIntoDict = allUsers.map(user => ({
        value: user.id,
        label: user.name,
        avatarUrl: user.avatarUrl,
    }));

    // function StyledSelect(props: SelectProps) {
    //     return (
    //         <Select
    //             {...props}
    //             styles={{
    //                 input: {
    //                     backgroundColor: '#F1F3F5',
    //                     border: 'none',
    //                     borderRadius: getRadius('sm'),
    //                 },
    //             }}
    //         />
    //     );
    // }

    const renderAutocompleteOption: AutocompleteProps['renderOption'] = ({ option }) => {
        const isSelected = userToShareWith && userToShareWith.id === option.value;
        const user = mappedAllUsersIntoDict.find(({ value }) => value === option.value);
        return (
            <Flex align="center" gap="sm">
                <UserAvatar active={isSelected ?? false} src={user?.avatarUrl} name={user?.label} />
                <Text size="xs">{user?.label}</Text>
            </Flex>
        );
    };

    return (
        <Modal
            opened={isOpen}
            onClose={onClose}
            size="xl"
            styles={{
                header: {
                    paddingLeft: '24px',
                    paddingRight: '24px',
                    paddingTop: '12px',
                },
                body: {
                    paddingTop: '0px',
                    paddingLeft: '24px',
                    paddingRight: '24px',
                },
            }}
        >
            {projectLoading && !projectInfo ? (
                <Flex justify="center" align="center" style={{ height: '300px' }}>
                    <Loader />
                </Flex>
            ) : (
                <ModalContent>
                    <Header>
                        <HeaderContent>
                            <Title>Доступ к {projectInfo?.name}</Title>
                            <Subtitle>
                                Поделиться списком {projectInfo?.name} с другими пользователями
                            </Subtitle>
                        </HeaderContent>
                    </Header>
                    <ActionRow>
                        <StyledAutocomplete
                            placeholder="Имя или эл. почта пользователя"
                            data={mappedAllUsersIntoDict}
                            value={userToShareWith?.name}
                            onChange={(value: string) => {
                                const user = allUsers.find(({ name }) => name === value);

                                if (user !== undefined) {
                                    setUserToShareWith(user);
                                }
                            }}
                            renderOption={renderAutocompleteOption}
                        />
                        <Button
                            style={{ flexShrink: 0 }}
                            onClick={handleShareWithUser}
                            loading={sharingLoading}
                            disabled={sharingLoading || !userToShareWith}
                        >
                            Поделиться
                        </Button>
                    </ActionRow>
                    {/* <PrivateLinkRow>
                        <LinkIcon />
                        <PrivateLinkContent>
                            <PrivateLinkTitle>Приватная ссылка</PrivateLinkTitle>
                            <PrivateLinkSubtitle>Будет доступна всем, кого вы пригласите в это пространство</PrivateLinkSubtitle>
                        </PrivateLinkContent>
                        <SecondaryButton>Скопировать ссылку</SecondaryButton>
                    </PrivateLinkRow> */}
                    <ActionRow style={{ paddingTop: '16px' }}>
                        <Text style={{ fontSize: '12px', fontWeight: '400', color: '#868e96' }}>
                            Предоставить доступ всем:
                        </Text>
                    </ActionRow>
                    <ActionRow>
                        {error !== null ? <Text c="red">{error}</Text> : null}
                        <StyledAccordion
                            value={accordionValue}
                            onChange={(value: string | string[] | null) => {
                                setAccordionValue(value as string | null);
                            }}
                            chevronPosition="left"
                        >
                            <Accordion.Item value="item-1">
                                <AccordionControl {...{ sharedWith }} />

                                <Separator />
                                <AccordionPanel {...{ sharedWith }}>
                                    <Accordion.Item value="item-2">
                                        {sharedWith.map(user => (
                                            <UserRow key={user.id}>
                                                <UserAvatar src={user.avatarUrl} size="sm" />
                                                <UserInfo>
                                                    <UserName>{user.name}</UserName>
                                                    {/* {index === 0 && (
                                                        <Badge color="#4C6EF51A" tt="none">
                                                            <BadgeText>Владелец</BadgeText>
                                                        </Badge>
                                                    )} */}
                                                </UserInfo>
                                                {/* <StyledSelect
                                                    data={['Все права', 'Редактирование', 'Просмотр']}
                                                    defaultValue="Все права"
                                                    style={{ width: '160px', flexShrink: 0 }}
                                                /> */}
                                            </UserRow>
                                        ))}
                                    </Accordion.Item>
                                </AccordionPanel>
                            </Accordion.Item>
                        </StyledAccordion>
                    </ActionRow>

                    {projectInfo?.isPrivate === true ? (
                        <ActionRow>
                            <Text
                                style={{
                                    fontSize: '12px',
                                    fontWeight: '400',
                                    color: '#868e96',
                                    flexGrow: 1,
                                }}
                            >
                                Это проект с приватным доступом
                            </Text>
                            <Button
                                leftSection={<LockClosedIcon color="#fff" />}
                                onClick={() => handleUpdateProjectPrivacy(false)}
                                loading={privacyUpdateLoading}
                                style={{
                                    backgroundColor: 'black',
                                    color: 'white',
                                    fontWeight: '400',
                                    fontSize: '14px',
                                    padding: '8px 12px',
                                    border: '1px solid #ced4da',
                                    borderRadius: '4px',
                                }}
                            >
                                Сделать публичным
                            </Button>
                        </ActionRow>
                    ) : (
                        <Button
                            leftSection={<LockClosedIcon />}
                            onClick={() => handleUpdateProjectPrivacy(true)}
                            loading={privacyUpdateLoading}
                            loaderProps={{ color: 'black' }}
                            style={{
                                backgroundColor: 'transparent',
                                color: 'black',
                                fontWeight: '400',
                                fontSize: '14px',
                                padding: '8px 12px',
                                border: '1px solid #ced4da',
                                borderRadius: '4px',
                            }}
                        >
                            Сделать приватным
                        </Button>
                    )}
                </ModalContent>
            )}
        </Modal>
    );
};

const ActionRow = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
`;

const StyledAutocomplete = styled(Autocomplete)`
    flex-grow: 1;
`;

const Header = styled.header`
    display: flex;
    align-items: center;
    gap: 12px;
`;

const HeaderContent = styled.div`
    display: flex;
    flex-direction: column;
`;

const Title = styled(Text)`
    font-size: 24px;
    font-weight: 600;
`;

const Subtitle = styled(Text)`
    font-size: 16px;
    font-weight: 400;
`;

const ModalContent = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
`;

// const PrivateLinkRow = styled.div`
//     padding-top: 16px;
//     display: flex;
//     align-items: center;
//     gap: 12px;
//     border-radius: 8px;
// `;

// const PrivateLinkContent = styled.div`
//     flex-grow: 1;
// `;

// const PrivateLinkTitle = styled(Text)`
//     font-weight: 600;
//     font-size: 14px;
// `;

// const PrivateLinkSubtitle = styled(Text)`
//     font-size: 10px;
//     color: #6c757d;
// `;

const StyledAccordion = styled(Accordion)`
    width: 100%;

    .mantine-Accordion-control {
        padding-right: 16px;
    }
`;

const ControlLeftContent = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
`;

const StyledAccordionPanel = styled(Accordion.Panel)`
    display: flex;
    flex-direction: column;
    background-color: #f8f9fa;
    padding: 20px 60px;
`;

const Separator = styled.div`
    height: 1px;
    background-color: #e9ecef;
    margin: 0;
    margin-top: 19px;
`;

const UserRow = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 8px 0;
`;

const UserInfo = styled.div`
    display: flex;
    flex-direction: row;
    flex-grow: 1;
    gap: 8px;
`;

const UserName = styled(Text)`
    font-weight: 400;
    font-size: 14px;
`;

// const BadgeText = styled(Text)`
//     font-weight: 400;
//     font-size: 10px;
//     color: #4c6ef5;
// `;

// const SecondaryButton = styled(Button)`
//     background-color: transparent;
//     color: black;
//     font-weight: 400;
//     font-size: 14px;
//     padding: 8px 12px;
//     border: 1px solid #ced4da;
//     border-radius: 4px;
// ` as typeof Button; // This ensures all Button props are properly typed
