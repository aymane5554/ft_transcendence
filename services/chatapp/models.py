from typing import Optional
import datetime
import decimal
import enum
import uuid

from sqlalchemy import BigInteger, Boolean, CheckConstraint, Date, DateTime, Enum, ForeignKeyConstraint, Index, Integer, Numeric, PrimaryKeyConstraint, String, Text, Time, UniqueConstraint, Uuid, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

class Base(DeclarativeBase):
    pass


class FileType(str, enum.Enum):
    PROFILE = 'profile'
    PRODUCT = 'product'
    MESSAGE = 'message'
    DOCUMENT = 'document'
    PHARMACY = 'pharmacy'


class GuardType(str, enum.Enum):
    JOUR = 'JOUR'
    NUIT = 'NUIT'
    _24_HEURES = '24_HEURES'


class Messagetype(str, enum.Enum):
    CHAT = 'chat'
    IMAGE = 'image'
    AUDIO = 'audio'
    APPLICATION = 'application'
    DELETE_REQUEST = 'delete_request'


class Role(str, enum.Enum):
    CLIENT = 'client'
    PHARMACY = 'pharmacy'
    ADMIN = 'admin'
    SUPERADMIN = 'superadmin'


class Status(str, enum.Enum):
    PENDING = 'pending'
    ACCEPTED = 'accepted'
    REJECTED = 'rejected'


class BlacklistedTokens(Base):
    __tablename__ = 'blacklisted_tokens'
    __table_args__ = (
        PrimaryKeyConstraint('token_id', name='blacklisted_tokens_pkey'),
        UniqueConstraint('token', name='blacklisted_tokens_token_key'),
        Index('indexed_blacklisted_tokens', 'token')
    )

    token_id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    token: Mapped[str] = mapped_column(String, nullable=False)
    expires_at: Mapped[datetime.datetime] = mapped_column(DateTime(True), nullable=False)


class Files(Base):
    __tablename__ = 'files'
    __table_args__ = (
        ForeignKeyConstraint(['receiver_id'], ['users.user_id'], ondelete='SET NULL', name='files_receiver_id_fkey'),
        ForeignKeyConstraint(['sender_id'], ['users.user_id'], ondelete='SET NULL', name='files_sender_id_fkey'),
        PrimaryKeyConstraint('id', name='files_pkey')
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    title: Mapped[str] = mapped_column(Text, nullable=False, server_default=text("'untitled'::text"))
    extension: Mapped[str] = mapped_column(Text, nullable=False, server_default=text("''::text"))
    file_size: Mapped[int] = mapped_column(Integer, nullable=False)
    file_type: Mapped[FileType] = mapped_column(Enum(FileType, values_callable=lambda cls: [member.value for member in cls], name='file_type'), nullable=False)
    media_type: Mapped[str] = mapped_column(Text, nullable=False)
    sender_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    receiver_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, server_default=text('CURRENT_TIMESTAMP'))

    receiver: Mapped[Optional['Users']] = relationship('Users', foreign_keys=[receiver_id], back_populates='files_receiver')
    sender: Mapped[Optional['Users']] = relationship('Users', foreign_keys=[sender_id], back_populates='files_sender')
    users_avatar: Mapped[list['Users']] = relationship('Users', foreign_keys='[Users.avatar_id]', back_populates='avatar')
    pharmacies: Mapped[list['Pharmacies']] = relationship('Pharmacies', back_populates='ph_avatar')


class OrphanFiles(Base):
    __tablename__ = 'orphan_files'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='orphan_files_pkey'),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    path: Mapped[str] = mapped_column(Text, nullable=False)


class Products(Base):
    __tablename__ = 'products'
    __table_args__ = (
        PrimaryKeyConstraint('pr_id', name='products_pkey'),
        UniqueConstraint('name', name='products_name_key')
    )

    pr_id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    name: Mapped[str] = mapped_column(String, nullable=False)
    ppm_price: Mapped[decimal.Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    form: Mapped[Optional[str]] = mapped_column(String)
    dosage: Mapped[Optional[str]] = mapped_column(String)
    manufacturer: Mapped[Optional[str]] = mapped_column(String)
    amm_number: Mapped[Optional[str]] = mapped_column(String)
    tableau: Mapped[Optional[str]] = mapped_column(String(1))
    is_reimbursable: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    taux_remboursement: Mapped[Optional[decimal.Decimal]] = mapped_column(Numeric(5, 2))
    code_tarif_reference: Mapped[Optional[str]] = mapped_column(String)
    base_remboursement: Mapped[Optional[decimal.Decimal]] = mapped_column(Numeric(10, 2))
    verified: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    category: Mapped[Optional[str]] = mapped_column(String)

    listed_products: Mapped[list['ListedProducts']] = relationship('ListedProducts', back_populates='pr')


class PublicapiClients(Base):
    __tablename__ = 'publicapi_clients'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='publicapi_clients_pkey'),
        UniqueConstraint('email', name='publicapi_clients_email_key'),
        UniqueConstraint('token', name='publicapi_clients_token_key')
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    full_name: Mapped[str] = mapped_column(String, nullable=False)
    token: Mapped[str] = mapped_column(String, nullable=False)
    email: Mapped[str] = mapped_column(String, nullable=False)
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))


class TemporaryUsers(Base):
    __tablename__ = 'temporary_users'
    __table_args__ = (
        PrimaryKeyConstraint('user_id', name='temporary_users_pkey'),
        UniqueConstraint('email', name='temporary_users_email_key')
    )

    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    first_name: Mapped[str] = mapped_column(String, nullable=False)
    last_name: Mapped[str] = mapped_column(String, nullable=False)
    email: Mapped[str] = mapped_column(String, nullable=False)


class Users(Base):
    __tablename__ = 'users'
    __table_args__ = (
        ForeignKeyConstraint(['avatar_id'], ['files.id'], ondelete='SET NULL', name='users_avatar_id_fkey'),
        PrimaryKeyConstraint('user_id', name='users_pkey'),
        UniqueConstraint('email', name='users_email_key'),
        UniqueConstraint('reset_token', name='users_reset_token_key')
    )

    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    first_name: Mapped[str] = mapped_column(String, nullable=False)
    last_name: Mapped[str] = mapped_column(String, nullable=False)
    phone: Mapped[str] = mapped_column(String, nullable=False)
    email: Mapped[str] = mapped_column(String, nullable=False)
    city: Mapped[str] = mapped_column(String, nullable=False)
    region: Mapped[str] = mapped_column(String, nullable=False)
    role: Mapped[Role] = mapped_column(Enum(Role, values_callable=lambda cls: [member.value for member in cls], name='role'), nullable=False, server_default=text("'client'::role"))
    enable_2fa: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    code_2fa: Mapped[Optional[str]] = mapped_column(String)
    delete_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True))
    deleted_by_admin: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    password: Mapped[Optional[str]] = mapped_column(String)
    reset_token: Mapped[Optional[str]] = mapped_column(String)
    reset_token_expire_time: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True))
    avatar_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    files_receiver: Mapped[list['Files']] = relationship('Files', foreign_keys='[Files.receiver_id]', back_populates='receiver')
    files_sender: Mapped[list['Files']] = relationship('Files', foreign_keys='[Files.sender_id]', back_populates='sender')
    avatar: Mapped[Optional['Files']] = relationship('Files', foreign_keys=[avatar_id], back_populates='users_avatar')
    conversations_ph: Mapped[list['Conversations']] = relationship('Conversations', foreign_keys='[Conversations.ph_id]', back_populates='ph')
    conversations_user: Mapped[list['Conversations']] = relationship('Conversations', foreign_keys='[Conversations.user_id]', back_populates='user')
    pharmacies: Mapped[Optional['Pharmacies']] = relationship('Pharmacies', uselist=False, back_populates='user')
    messages_receiver: Mapped[list['Messages']] = relationship('Messages', foreign_keys='[Messages.receiver_id]', back_populates='receiver')
    messages_sender: Mapped[list['Messages']] = relationship('Messages', foreign_keys='[Messages.sender_id]', back_populates='sender')
    notifications: Mapped[list['Notifications']] = relationship('Notifications', back_populates='user')
    product_watchers: Mapped[list['ProductWatchers']] = relationship('ProductWatchers', back_populates='user')


class Conversations(Base):
    __tablename__ = 'conversations'
    __table_args__ = (
        ForeignKeyConstraint(['ph_id'], ['users.user_id'], ondelete='CASCADE', name='conversations_ph_id_fkey'),
        ForeignKeyConstraint(['user_id'], ['users.user_id'], ondelete='CASCADE', name='conversations_user_id_fkey'),
        PrimaryKeyConstraint('conv_id', name='conversations_pkey')
    )

    conv_id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    user_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    ph_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))
    updated_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    ph: Mapped[Optional['Users']] = relationship('Users', foreign_keys=[ph_id], back_populates='conversations_ph')
    user: Mapped[Optional['Users']] = relationship('Users', foreign_keys=[user_id], back_populates='conversations_user')
    messages: Mapped[list['Messages']] = relationship('Messages', back_populates='conv')


class Pharmacies(Base):
    __tablename__ = 'pharmacies'
    __table_args__ = (
        ForeignKeyConstraint(['ph_avatar_id'], ['files.id'], ondelete='SET NULL', name='pharmacies_ph_avatar_id_fkey'),
        ForeignKeyConstraint(['user_id'], ['users.user_id'], ondelete='CASCADE', name='pharmacies_user_id_fkey'),
        PrimaryKeyConstraint('ph_id', name='pharmacies_pkey'),
        UniqueConstraint('inpe', name='pharmacies_inpe_key'),
        UniqueConstraint('rc', name='pharmacies_rc_key'),
        UniqueConstraint('user_id', name='pharmacies_user_id_key')
    )

    ph_id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    name: Mapped[str] = mapped_column(String, nullable=False)
    phone: Mapped[str] = mapped_column(String, nullable=False)
    views: Mapped[int] = mapped_column(Integer, nullable=False, server_default=text('0'))
    status: Mapped[Status] = mapped_column(Enum(Status, values_callable=lambda cls: [member.value for member in cls], name='status'), nullable=False, server_default=text("'pending'::status"))
    inpe: Mapped[Optional[str]] = mapped_column(String)
    rc: Mapped[Optional[str]] = mapped_column(String)
    patente: Mapped[Optional[str]] = mapped_column(String)
    user_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    longitude: Mapped[Optional[decimal.Decimal]] = mapped_column(Numeric(9, 6))
    latitude: Mapped[Optional[decimal.Decimal]] = mapped_column(Numeric(9, 6))
    region: Mapped[Optional[str]] = mapped_column(String)
    city: Mapped[Optional[str]] = mapped_column(String)
    ph_avatar_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    ph_avatar: Mapped[Optional['Files']] = relationship('Files', back_populates='pharmacies')
    user: Mapped[Optional['Users']] = relationship('Users', back_populates='pharmacies')
    listed_products: Mapped[list['ListedProducts']] = relationship('ListedProducts', back_populates='ph')
    pharmacy_guards: Mapped[list['PharmacyGuards']] = relationship('PharmacyGuards', back_populates='ph')
    pharmacy_standard_hours: Mapped[list['PharmacyStandardHours']] = relationship('PharmacyStandardHours', back_populates='ph')


class UsersStorage(Users):
    __tablename__ = 'users_storage'
    __table_args__ = (
        ForeignKeyConstraint(['user_id'], ['users.user_id'], ondelete='CASCADE', name='users_storage_user_id_fkey'),
        PrimaryKeyConstraint('user_id', name='users_storage_pkey')
    )

    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True)
    storage_used: Mapped[Optional[int]] = mapped_column(BigInteger, server_default=text('0'))


class ListedProducts(Base):
    __tablename__ = 'listed_products'
    __table_args__ = (
        ForeignKeyConstraint(['ph_id'], ['pharmacies.ph_id'], ondelete='CASCADE', name='listed_products_ph_id_fkey'),
        ForeignKeyConstraint(['pr_id'], ['products.pr_id'], ondelete='CASCADE', name='listed_products_pr_id_fkey'),
        PrimaryKeyConstraint('id', name='listed_products_pkey'),
        UniqueConstraint('ph_id', 'pr_id', name='listed_products_ph_id_pr_id_key')
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    ph_id: Mapped[uuid.UUID] = mapped_column(Uuid, nullable=False)
    pr_id: Mapped[uuid.UUID] = mapped_column(Uuid, nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False, server_default=text('0'))
    in_stock: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    updated_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    ph: Mapped['Pharmacies'] = relationship('Pharmacies', back_populates='listed_products')
    pr: Mapped['Products'] = relationship('Products', back_populates='listed_products')
    notifications: Mapped[list['Notifications']] = relationship('Notifications', back_populates='lpr')
    product_watchers: Mapped[list['ProductWatchers']] = relationship('ProductWatchers', back_populates='lpr')


class Messages(Base):
    __tablename__ = 'messages'
    __table_args__ = (
        ForeignKeyConstraint(['conv_id'], ['conversations.conv_id'], ondelete='CASCADE', name='messages_conv_id_fkey'),
        ForeignKeyConstraint(['receiver_id'], ['users.user_id'], ondelete='CASCADE', name='messages_receiver_id_fkey'),
        ForeignKeyConstraint(['sender_id'], ['users.user_id'], ondelete='CASCADE', name='messages_sender_id_fkey'),
        PrimaryKeyConstraint('ms_id', name='messages_pkey')
    )

    ms_id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    msg: Mapped[str] = mapped_column(Text, nullable=False)
    conv_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    sender_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    receiver_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    sender_role: Mapped[Optional[str]] = mapped_column(String)
    title: Mapped[Optional[str]] = mapped_column(String)
    msg_type: Mapped[Optional[Messagetype]] = mapped_column(Enum(Messagetype, values_callable=lambda cls: [member.value for member in cls], name='messagetype'), server_default=text("'chat'::messagetype"))
    is_read: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    conv: Mapped[Optional['Conversations']] = relationship('Conversations', back_populates='messages')
    receiver: Mapped[Optional['Users']] = relationship('Users', foreign_keys=[receiver_id], back_populates='messages_receiver')
    sender: Mapped[Optional['Users']] = relationship('Users', foreign_keys=[sender_id], back_populates='messages_sender')


class PharmacyGuards(Base):
    __tablename__ = 'pharmacy_guards'
    __table_args__ = (
        ForeignKeyConstraint(['ph_id'], ['pharmacies.ph_id'], ondelete='CASCADE', name='pharmacy_guards_ph_id_fkey'),
        PrimaryKeyConstraint('id', name='pharmacy_guards_pkey'),
        UniqueConstraint('ph_id', 'guard_date', name='pharmacy_guards_ph_id_guard_date_key')
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    guard_date: Mapped[datetime.date] = mapped_column(Date, nullable=False)
    type: Mapped[GuardType] = mapped_column(Enum(GuardType, values_callable=lambda cls: [member.value for member in cls], name='guard_type'), nullable=False)
    ph_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)

    ph: Mapped[Optional['Pharmacies']] = relationship('Pharmacies', back_populates='pharmacy_guards')


class PharmacyStandardHours(Base):
    __tablename__ = 'pharmacy_standard_hours'
    __table_args__ = (
        CheckConstraint('day_of_week >= 0 AND day_of_week <= 4', name='pharmacy_standard_hours_day_of_week_check'),
        ForeignKeyConstraint(['ph_id'], ['pharmacies.ph_id'], ondelete='CASCADE', name='pharmacy_standard_hours_ph_id_fkey'),
        PrimaryKeyConstraint('id', name='pharmacy_standard_hours_pkey'),
        UniqueConstraint('ph_id', 'day_of_week', name='pharmacy_standard_hours_ph_id_day_of_week_key')
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    day_of_week: Mapped[int] = mapped_column(Integer, nullable=False)
    ph_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)
    morning_open: Mapped[Optional[datetime.time]] = mapped_column(Time)
    morning_close: Mapped[Optional[datetime.time]] = mapped_column(Time)
    evening_open: Mapped[Optional[datetime.time]] = mapped_column(Time)
    evening_close: Mapped[Optional[datetime.time]] = mapped_column(Time)

    ph: Mapped[Optional['Pharmacies']] = relationship('Pharmacies', back_populates='pharmacy_standard_hours')


class Notifications(Base):
    __tablename__ = 'notifications'
    __table_args__ = (
        ForeignKeyConstraint(['lpr_id'], ['listed_products.id'], ondelete='SET NULL', name='notifications_lpr_id_fkey'),
        ForeignKeyConstraint(['user_id'], ['users.user_id'], ondelete='CASCADE', name='notifications_user_id_fkey'),
        PrimaryKeyConstraint('id', name='notifications_pkey')
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    is_read: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=text('false'))
    created_at: Mapped[datetime.datetime] = mapped_column(DateTime(True), nullable=False, server_default=text('now()'))
    lpr_id: Mapped[Optional[uuid.UUID]] = mapped_column(Uuid)

    lpr: Mapped[Optional['ListedProducts']] = relationship('ListedProducts', back_populates='notifications')
    user: Mapped['Users'] = relationship('Users', back_populates='notifications')


class ProductWatchers(Base):
    __tablename__ = 'product_watchers'
    __table_args__ = (
        ForeignKeyConstraint(['lpr_id'], ['listed_products.id'], ondelete='CASCADE', name='product_watchers_lpr_id_fkey'),
        ForeignKeyConstraint(['user_id'], ['users.user_id'], ondelete='CASCADE', name='product_watchers_user_id_fkey'),
        PrimaryKeyConstraint('id', name='product_watchers_pkey'),
        UniqueConstraint('user_id', 'lpr_id', name='product_watchers_user_id_lpr_id_key')
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, server_default=text('gen_random_uuid()'))
    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, nullable=False)
    lpr_id: Mapped[uuid.UUID] = mapped_column(Uuid, nullable=False)

    lpr: Mapped['ListedProducts'] = relationship('ListedProducts', back_populates='product_watchers')
    user: Mapped['Users'] = relationship('Users', back_populates='product_watchers')
